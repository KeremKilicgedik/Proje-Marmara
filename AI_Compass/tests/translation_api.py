"""Functional translation checks using only a local HTTP provider fixture."""
import argparse
import hashlib
import json
import socket
import sqlite3
import tempfile
from contextlib import closing
import sys
import threading
import time
from contextlib import contextmanager
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))
from reviews_api import A, B, OTHER, TOOL, review, running
from translation_service import TranslationError, TranslationService, translation_endpoint

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('--output', type=Path, default=Path(tempfile.gettempdir()) / Path('ai-compass-translation-api'))
args = parser.parse_args()
args.output.mkdir(parents=True, exist_ok=True)
KEY = 'local-fixture-provider-key'
REPORT = {'success': False, 'external_provider_requests': 0, 'real_models_used': False, 'groups': []}


def passed(label, detail):
    REPORT['groups'].append({'name': label, 'detail': detail})
    print('PASS', label, flush=True)


def database_rows(database):
    with closing(sqlite3.connect(database)) as conn, conn:
        conn.row_factory = sqlite3.Row
        return [dict(row) for row in conn.execute('SELECT * FROM reviews ORDER BY owner,tool_id')]


@contextmanager
def provider():
    state = {'calls': [], 'mode': 'ok'}

    class MockProvider(BaseHTTPRequestHandler):
        def log_message(self, *arguments):
            pass

        def do_POST(self):
            payload = json.loads(self.rfile.read(int(self.headers['Content-Length'])))
            state['calls'].append({'path': self.path, 'payload': payload})
            mode = state['mode']
            response = {'translatedText': 'Yararlı bir araç.', 'detectedLanguage': {'language': 'en', 'confidence': 99}}
            status, content_type, raw = 200, 'application/json; charset=utf-8', None
            if mode == 'empty':
                response['translatedText'] = '  '
            elif mode == 'missing':
                response = {'message': 'No translation'}
            elif mode == 'array':
                response = []
            elif mode == 'translation_array':
                response['translatedText'] = ['text']
            elif mode == 'long_text':
                response['translatedText'] = 'a' * 4001
            elif mode == 'surrogate':
                response['translatedText'] = '\ud800'
            elif mode == 'bad_language':
                response['detectedLanguage']['language'] = '<not-a-language>'
            elif mode == 'blocked':
                response['translatedText'] = 'salak'
            elif mode == 'malformed':
                raw = b'{'
            elif mode == 'oversize':
                raw = b'a' * 33000
            elif mode == 'html':
                content_type, raw = 'text/html', b'<p>not JSON</p>'
            elif mode == 'error':
                status, response = 500, {'error': 'Do not return ' + KEY}
            elif mode == 'redirect':
                status, response = 302, {'message': 'redirect'}
            elif mode == 'slow':
                time.sleep(.2)
            elif mode == 'incomplete':
                self.send_response(200)
                self.send_header('Content-Type', 'application/json')
                self.send_header('Content-Length', '1000')
                self.end_headers()
                self.wfile.write(b'{')
                self.close_connection = True
                return
            if raw is None:
                raw = json.dumps(response, ensure_ascii=True).encode()
            self.send_response(status)
            self.send_header('Content-Type', content_type)
            self.send_header('Content-Length', str(len(raw)))
            if mode == 'redirect':
                self.send_header('Location', '/must-not-receive-a-request')
            self.end_headers()
            try:
                self.wfile.write(raw)
            except (BrokenPipeError, ConnectionResetError):
                pass

    with ThreadingHTTPServer(('127.0.0.1', 0), MockProvider) as httpd:
        thread = threading.Thread(target=httpd.serve_forever, daemon=True)
        thread.start()
        try:
            yield f'http://127.0.0.1:{httpd.server_port}/translate', state
        finally:
            httpd.shutdown()
            thread.join(timeout=3)


def post(request, identifier, text, token=A, target='tr', **extra):
    return request(token, {'review_id': identifier, 'text': text, 'target': target}, path='/api/translate', **extra)


def owned(request, token=A):
    return next(row for row in request(token)[1]['reviews'] if row['mine'])


def configuration_checks():
    for endpoint in ['https://translate.example.com/translate', 'http://127.0.0.1:5000/translate', 'http://[::1]:5000/translate', 'http://localhost:5000/translate']:
        assert translation_endpoint(endpoint) == endpoint
    for endpoint in ['http://remote.example/translate', 'file:///tmp/translate', 'https://user:secret@example.com/translate', 'https://example.com/translate?api_key=secret', 'https://example.com/translate#secret', 'http://[invalid/', 'https://example.com:99999/translate']:
        try:
            translation_endpoint(endpoint)
        except ValueError as error:
            assert endpoint not in str(error) and 'secret' not in str(error)
        else:
            raise AssertionError(endpoint)
    with running() as (request, database, _):
        assert request(A, review(comment='A useful tool.'))[0] == 200
        identifier = owned(request)['review_id']
        before = database_rows(database)
        status, response, _ = post(request, identifier, 'A useful tool.')
        assert status == 503 and response['code'] == 'translation_unavailable'
        assert request()[1]['config']['translation_enabled'] is False
        assert database_rows(database) == before
        assert request(path='/comment_policy.json')[0] == 200
    passed('Explicit provider configuration and disabled default', 'Remote HTTP/credentials/query/fragment rejected; no default provider; shared policy served as JSON')


def access_and_cache_checks(endpoint, state):
    with running(TRANSLATE_URL=endpoint, TRANSLATE_KEY=KEY, TRANSLATE_IP_LIMIT=500, TRANSLATE_OWNER_LIMIT=400) as (request, database, _):
        comment = 'Useful tool.\r\n[Coding] Clean code.'
        canonical = comment.replace('\r\n', '\n')
        assert request(A, review(comment=comment))[0] == 200
        identifier = owned(request)['review_id']
        before = database_rows(database)
        config = request()[1]['config']
        assert config['translation_enabled'] is True and KEY not in json.dumps(config) and endpoint not in json.dumps(config)
        initial_count = len(state['calls'])
        status, result, _ = post(request, identifier, canonical)
        assert status == 200, (status, result)
        assert result == {'translatedText': 'Yararlı bir araç.', 'targetLanguage': 'tr', 'sourceLanguage': 'en', 'provider': 'LibreTranslate', 'cached': False}
        assert state['calls'][-1] == {'path': '/translate', 'payload': {'q': canonical, 'source': 'auto', 'target': 'tr', 'format': 'text', 'api_key': KEY}}
        assert post(request, identifier, comment)[1]['cached'] is True
        assert post(request, identifier, canonical, token=B)[1]['cached'] is True
        assert len(state['calls']) == initial_count + 1
        assert database_rows(database) == before
        assert post(request, identifier, 'Clean code.')[0] == 200
        assert state['calls'][-1]['payload']['q'] == 'Clean code.'
        count = len(state['calls'])
        invalid_requests = [
            lambda: post(request, identifier, canonical, token=None),
            lambda: post(request, identifier, canonical, headers={'Origin': 'https://foreign.example'}),
            lambda: post(request, identifier, canonical, headers={'Sec-Fetch-Site': 'cross-site'}),
        ]
        for call in invalid_requests:
            assert call()[0] == 403
        for text in ['', '  ', 'a' * 501]:
            assert post(request, identifier, text)[0] == 400
        assert post(request, identifier, canonical, target='fr')[0] == 400
        assert post(request, 'invalid', canonical)[0] == 400
        assert post(request, '0' * 32, canonical)[0] == 404
        assert post(request, identifier, 'An unrelated text.')[1]['code'] == 'translation_text_mismatch'
        assert request(A, [], path='/api/translate')[1]['code'] == 'invalid_translation'
        assert request(A, raw=b'{', path='/api/translate')[0] == 400
        assert post(request, identifier, canonical, headers={'Content-Type': 'text/plain'})[0] == 415
        assert len(state['calls']) == count and database_rows(database) == before
        with closing(sqlite3.connect(database)) as conn, conn:
            conn.execute("UPDATE reviews SET status='pending' WHERE review_id=?", (identifier,))
        pending = database_rows(database)
        assert post(request, identifier, canonical, token=B)[0] == 404
        assert post(request, identifier, canonical)[1]['cached'] is True
        assert database_rows(database) == pending and len(state['calls']) == count
        with closing(sqlite3.connect(database)) as conn, conn:
            conn.execute("UPDATE reviews SET status='approved',comment='salak' WHERE review_id=?", (identifier,))
        blocked = database_rows(database)
        assert post(request, identifier, 'salak')[0] == 422
        assert post(request, identifier, 'salak', token=B)[0] == 404
        assert database_rows(database) == blocked and len(state['calls']) == count
        assert request(A, review(comment='Edited clean comment.'))[0] == 200
        assert post(request, identifier, canonical)[1]['code'] == 'translation_text_mismatch'
        assert len(state['calls']) == count
        assert request(A, {'tool_id': TOOL, 'delete': True})[0] == 200
        assert post(request, identifier, 'Clean code.')[0] == 404
        assert len(state['calls']) == count
    passed('Review-bound access, LF normalization, cache and no database mutation', 'Only an approved/owned existing review or segment; access rechecked on cache hits, edits and deletion; key only reaches local provider')


def invalid_provider_checks(endpoint, state):
    modes = {'empty': (502, 'translation_invalid_response'), 'missing': (502, 'translation_invalid_response'),
             'array': (502, 'translation_invalid_response'), 'translation_array': (502, 'translation_invalid_response'),
             'long_text': (502, 'translation_invalid_response'), 'surrogate': (502, 'translation_invalid_response'),
             'malformed': (502, 'translation_invalid_response'), 'oversize': (502, 'translation_invalid_response'),
             'html': (502, 'translation_invalid_response'), 'error': (503, 'translation_unavailable'),
             'redirect': (503, 'translation_unavailable'), 'incomplete': (502, 'translation_invalid_response'),
             'blocked': (422, 'comment_blocked')}
    with running(TRANSLATE_URL=endpoint, TRANSLATE_KEY=KEY, TRANSLATE_IP_LIMIT=500, TRANSLATE_OWNER_LIMIT=400) as (request, database, _):
        for index, (mode, expected) in enumerate(modes.items()):
            comment = f'A useful example number {index}.'
            assert request(A, review(comment=comment))[0] == 200
            identifier = owned(request)['review_id']
            before = database_rows(database)
            state['mode'] = mode
            count = len(state['calls'])
            status, result, _ = post(request, identifier, comment)
            assert (status, result.get('code')) == expected, (mode, status, result)
            assert len(state['calls']) == count + 1, 'Unexpected redirect or retry'
            assert KEY not in json.dumps(result) and endpoint not in json.dumps(result)
            assert database_rows(database) == before
        state['mode'] = 'bad_language'
        assert request(A, review(comment='A final clean comment.'))[0] == 200
        result = post(request, owned(request)['review_id'], 'A final clean comment.')[1]
        assert result['sourceLanguage'] == ''
        state['mode'] = 'ok'
    passed('Provider failures stay structured and non-destructive', {'failure_modes': list(modes), 'invalid_source_language_omitted': True, 'redirects_followed': 0})


def limit_checks(endpoint, state):
    with running(TRANSLATE_URL=endpoint, TRANSLATE_IP_LIMIT=2, TRANSLATE_OWNER_LIMIT=1) as (request, _, __):
        assert request(A, review(comment='Useful for projects.'))[0] == 200
        identifier = owned(request)['review_id']
        assert post(request, identifier, 'Useful for projects.')[0] == 200
        status, result, headers = post(request, identifier, 'Useful for projects.')
        assert status == 429 and int(headers['Retry-After']) > 0
        assert post(request, identifier, 'Useful for projects.', token=B)[0] == 200
        assert post(request, identifier, 'Useful for projects.', token='c' * 64)[0] == 429
        assert request(A, review(comment='My saved edit still works.'))[0] == 200
    service = TranslationService(endpoint, timeout=.05, cache_size=2)
    for text in ('One', 'Two', 'Three'):
        service.translate(text, 'tr')
    assert len(service.cache) == 2
    count = len(state['calls'])
    assert service.translate('Three', 'tr')['cached'] is True and len(state['calls']) == count
    assert service.translate('One', 'tr')['cached'] is False and len(state['calls']) == count + 1
    expiring = TranslationService(endpoint, cache_ttl=0)
    expiring.translate('No persistence', 'tr')
    assert expiring.translate('No persistence', 'tr')['cached'] is False
    for _ in range(4):
        assert service.inflight.acquire(blocking=False)
    try:
        service.translate('At capacity', 'tr')
        raise AssertionError('Concurrency limit not enforced')
    except TranslationError as error:
        assert error.code == 'translation_busy'
    finally:
        for _ in range(4):
            service.inflight.release()
    state['mode'] = 'slow'
    started = time.monotonic()
    try:
        service.translate('Timed request', 'tr')
        raise AssertionError('Provider timeout not enforced')
    except TranslationError as error:
        assert error.code == 'translation_unavailable' and time.monotonic() - started < 1
    state['mode'] = 'ok'
    passed('Independent translation quotas, bounded cache/concurrency and provider timeout', 'IP/owner limits do not consume review-save quota; 2-entry fixture evicts; zero TTL expires; fifth in-flight call refused; delayed local provider times out')


try:
    configuration_checks()
    with provider() as (endpoint, state):
        access_and_cache_checks(endpoint, state)
        invalid_provider_checks(endpoint, state)
        limit_checks(endpoint, state)
        REPORT['local_fixture_requests'] = len(state['calls'])
    REPORT['success'] = True
finally:
    REPORT['source_hashes'] = {name: hashlib.sha256((ROOT / name).read_bytes()).hexdigest()
        for name in ('server.py', 'comment_moderation.py', 'comment_policy.json', 'translation_service.py', 'tests/translation_api.py')}
    (args.output / 'results.json').write_text(json.dumps(REPORT, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')

print('ALL TRANSLATION API CHECKS PASSED; no external provider calls', flush=True)
