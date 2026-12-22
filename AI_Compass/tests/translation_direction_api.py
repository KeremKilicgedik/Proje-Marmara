"""Regression checks for opposite-language comment translation; local fixture only."""
import argparse
import hashlib
import json
import sqlite3
import tempfile
from contextlib import closing
import sys
import threading
import traceback
from contextlib import contextmanager
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))
from reviews_api import A, B, TOOL, review, running

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('--output', type=Path, default=Path(tempfile.gettempdir()) / Path('ai-compass-translation-direction'))
args = parser.parse_args()
args.output.mkdir(parents=True, exist_ok=True)
REPORT = {'success': False, 'external_provider_requests': 0, 'groups': []}
ABSENT = object()


def passed(name, detail):
    REPORT['groups'].append({'name': name, 'detail': detail})
    print('PASS', name, flush=True)


def records(database):
    with closing(sqlite3.connect(database)) as conn, conn:
        conn.row_factory = sqlite3.Row
        return [dict(row) for row in conn.execute('SELECT * FROM reviews ORDER BY owner,tool_id')]


@contextmanager
def provider():
    state = {'calls': [], 'source': 'tr', 'mode': 'normal'}

    class Fixture(BaseHTTPRequestHandler):
        def log_message(self, *arguments):
            pass

        def do_POST(self):
            payload = json.loads(self.rfile.read(int(self.headers['Content-Length'])))
            state['calls'].append(payload)
            source, mode, target = state['source'], state['mode'], payload['target']
            base = source.lower().split('-')[0]
            translated = payload['q'] if target == base else ('The tool is useful.' if target == 'en' else 'Araç yararlı.')
            response = {'translatedText': translated, 'detectedLanguage': {'language': source}}
            status = 200
            if mode == 'missing':
                del response['detectedLanguage']
            elif mode == 'identical':
                response['translatedText'] = '  ' + payload['q'].replace('\n', '\r\n') + '  '
            elif mode == 'contradictory':
                response['detectedLanguage']['language'] = target
                response['translatedText'] = 'A different response.'
            elif mode == 'second_error' and target != base:
                status, response = 500, {'error': 'fixture unavailable'}
            elif mode == 'second_blocked' and target != base:
                response['translatedText'] = 'salak'
            raw = json.dumps(response, ensure_ascii=False).encode()
            self.send_response(status)
            self.send_header('Content-Type', 'application/json')
            self.send_header('Content-Length', str(len(raw)))
            self.end_headers()
            self.wfile.write(raw)

    with ThreadingHTTPServer(('127.0.0.1', 0), Fixture) as httpd:
        thread = threading.Thread(target=httpd.serve_forever, daemon=True)
        thread.start()
        try:
            yield f'http://127.0.0.1:{httpd.server_port}/translate', state
        finally:
            httpd.shutdown()
            thread.join(timeout=3)


def post(request, identifier, text, target, direction='opposite', token=A, **kwargs):
    body = {'review_id': identifier, 'text': text, 'target': target}
    if direction is not ABSENT:
        body['direction'] = direction
    return request(token, body, path='/api/translate', **kwargs)


def save(request, text):
    assert request(A, review(comment=text))[0] == 200
    return next(row['review_id'] for row in request(A)[1]['reviews'] if row['mine'])


def direction_checks(endpoint, state):
    with running(TRANSLATE_URL=endpoint, TRANSLATE_IP_LIMIT=300, TRANSLATE_OWNER_LIMIT=200) as (request, database, _):
        scenarios = [
            ('Türkçe yorum; sonuçlar yararlı.', 'tr-TR', 'tr', 'en', ['tr', 'en']),
            ('This English comment is useful.', 'en-US', 'en', 'tr', ['en', 'tr']),
            ('Bu yorumun hedefi baştan doğru.', 'tr', 'en', 'en', ['en']),
            ('This comment already has the right target.', 'en', 'tr', 'tr', ['tr']),
        ]
        for text, source, hint, final_target, targets in scenarios:
            state.update(source=source, mode='normal')
            identifier = save(request, text)
            before = records(database)
            count = len(state['calls'])
            status, result, _ = post(request, identifier, text, hint)
            assert status == 200 and result['targetLanguage'] == final_target, (source, hint, status, result)
            assert result['sourceLanguage'] == source
            assert result['translatedText'] != text
            assert [call['target'] for call in state['calls'][count:]] == targets
            assert all(call['source'] == 'auto' and call['q'] == text for call in state['calls'][count:])
            assert records(database) == before
            count = len(state['calls'])
            cached = post(request, identifier, text, hint)[1]
            assert cached['targetLanguage'] == final_target and cached['cached'] is True
            assert len(state['calls']) == count
        passed('TR→EN and EN→TR use detected source, including a wrong same-language hint',
               {'scenarios': 4, 'corrective_retry_maximum': 1, 'same_language_intermediate_exposed': False, 'cached_direction_preserved': True})

        count = len(state['calls'])
        for invalid in [None, '', 'fixed', 'auto', True, [], {}]:
            status, result, _ = post(request, identifier, text, hint, direction=invalid)
            assert status == 400 and result['code'] == 'invalid_translation', (invalid, status, result)
        assert len(state['calls']) == count
        assert post(request, identifier, text, hint, token=None)[0] == 403
        assert post(request, identifier, text, hint, headers={'Origin': 'https://foreign.example'})[0] == 403
        assert post(request, identifier, 'Unrelated text.', hint)[1]['code'] == 'translation_text_mismatch'
        with closing(sqlite3.connect(database)) as conn, conn:
            conn.execute("UPDATE reviews SET status='pending' WHERE review_id=?", (identifier,))
        assert post(request, identifier, text, hint, token=B)[0] == 404
        assert post(request, identifier, text, hint)[0] == 200
        assert len(state['calls']) == count
        with closing(sqlite3.connect(database)) as conn, conn:
            conn.execute("UPDATE reviews SET comment='salak' WHERE review_id=?", (identifier,))
        blocked_before = records(database)
        assert post(request, identifier, 'salak', hint)[1]['code'] == 'comment_blocked'
        assert records(database) == blocked_before and len(state['calls']) == count
        assert request(A, {'tool_id': TOOL, 'delete': True})[0] == 200
        assert post(request, identifier, text, hint)[0] == 404
        assert len(state['calls']) == count
        passed('Direction validation preserves access, content checks and cached-record validation',
               {'invalid_directions': 7, 'unauthorized_provider_requests': 0, 'blocked_or_deleted_provider_requests': 0})


def uncertain_and_legacy_checks(endpoint, state):
    with running(TRANSLATE_URL=endpoint, TRANSLATE_IP_LIMIT=300, TRANSLATE_OWNER_LIMIT=200) as (request, database, _):
        scenarios = [
            ('A comment with no reported source.', 'en', 'missing', 'tr', 1),
            ('Bonjour, cet outil est utile.', 'fr', 'normal', 'en', 1),
            ('A translation that stays\nunchanged.', 'en', 'identical', 'tr', 1),
            ('Provider detections contradict each other.', 'en', 'contradictory', 'en', 2),
        ]
        for text, source, mode, hint, expected_calls in scenarios:
            state.update(source=source, mode=mode)
            identifier = save(request, text)
            before = records(database)
            count = len(state['calls'])
            status, result, _ = post(request, identifier, text, hint)
            assert status == 409 and result['code'] == 'translation_needs_language', (mode, status, result)
            assert 'translatedText' not in result
            assert result.get('sourceLanguage', '') in ('', 'tr', 'en')
            assert len(state['calls']) == count + expected_calls
            assert records(database) == before
        passed('Unknown source, identical output and contradictory retry return needs-language without fake success',
               {'scenarios': 4, 'status': 409, 'code': 'translation_needs_language', 'retry_loop': False})

        for mode in ['second_error', 'second_blocked']:
            text = 'Safe source for ' + mode + '.'
            state.update(source='en', mode=mode)
            identifier = save(request, text)
            before = records(database)
            count = len(state['calls'])
            status, result, _ = post(request, identifier, text, 'en')
            expected = (503, 'translation_unavailable') if mode == 'second_error' else (422, 'comment_blocked')
            assert (status, result.get('code')) == expected
            assert 'translatedText' not in result and len(state['calls']) == count + 2
            assert records(database) == before
        passed('A failed or blocked corrective translation never exposes the intermediate result', {'scenarios': 2, 'database_unchanged': True})

        for mode in ['normal', 'missing']:
            text = 'Legacy fixed target comment ' + mode + '.'
            state.update(source='en', mode=mode)
            identifier = save(request, text)
            count = len(state['calls'])
            status, result, _ = post(request, identifier, text, 'en', direction=ABSENT)
            assert status == 200 and result['targetLanguage'] == 'en' and result['translatedText'] == text
            assert len(state['calls']) == count + 1
        passed('Omitted direction keeps fixed-target compatibility for manual language choice', {'scenarios': 2, 'automatic_retry': False})


def quota_check(endpoint, state):
    state.update(source='en', mode='normal')
    with running(TRANSLATE_URL=endpoint, TRANSLATE_IP_LIMIT=1, TRANSLATE_OWNER_LIMIT=1) as (request, database, _):
        text = 'An English quota check comment.'
        identifier = save(request, text)
        before = records(database)
        count = len(state['calls'])
        assert post(request, identifier, text, 'en')[0] == 200
        assert len(state['calls']) == count + 2
        status, _, headers = post(request, identifier, text, 'en')
        assert status == 429 and int(headers['Retry-After']) > 0
        assert len(state['calls']) == count + 2 and records(database) == before
    passed('One direction request keeps existing quota, with at most two provider calls', {'rate_limit_status': 429})


failure = None
try:
    with provider() as (endpoint, state):
        direction_checks(endpoint, state)
        uncertain_and_legacy_checks(endpoint, state)
        quota_check(endpoint, state)
        REPORT['local_provider_requests'] = len(state['calls'])
    REPORT['success'] = True
except Exception as error:
    failure = error
    REPORT['failure'] = {'type': type(error).__name__, 'message': str(error), 'traceback': traceback.format_exc()}
    print('FAIL', repr(error), flush=True)
finally:
    REPORT['source_hashes'] = {name: hashlib.sha256((ROOT / name).read_bytes()).hexdigest()
        for name in ('server.py', 'translation_service.py', 'comment_moderation.py', 'comment_policy.json', 'tests/translation_direction_api.py')}
    (args.output / 'results.json').write_text(json.dumps(REPORT, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
if failure:
    raise SystemExit(1)
print('ALL TRANSLATION DIRECTION CHECKS PASSED; no external provider calls', flush=True)
