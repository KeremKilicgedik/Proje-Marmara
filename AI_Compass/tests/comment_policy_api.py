"""Direct HTTP regression for comment policy enforcement and safe edits.

No browser or translation provider is used. Each moderation mode runs against
an isolated temporary database; rejected requests must leave it unchanged.
"""
from contextlib import contextmanager
from pathlib import Path
import argparse
import hashlib
import json
import os
import socket
import sqlite3
from contextlib import closing
import subprocess
import sys
import tempfile
import time
import traceback
import urllib.error
import urllib.request

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('--root', type=Path, default=Path(__file__).resolve().parents[1])
parser.add_argument('--output', type=Path, default=Path(tempfile.gettempdir()) / 'ai-compass-comment-policy-api')
args = parser.parse_args()
ROOT, OUT = args.root.resolve(), args.output.resolve()
OUT.mkdir(parents=True, exist_ok=True)
TOOL = 'AI-029'
OWNER = 'a' * 64
BLOCKED = [
    'salak', 'Sen bir aptalsın.', 'You are an idiot.', 'This is fucking useless.',
    's.a.l.a.k', 's a l a k', 's4l4k', 'f.u.c.k', 'f u c k', 'fück',
    'şerefsiz', 'sh1t', 'f\u200buck',
    'Genel deneyim iyiydi.\n[Kod yazma ve geliştirme] salak',
    'Useful overall.\n[Coding] You are an idiot.',
]
BENIGN = [
    '',
    'Sıkıntı yok, başarılı bir sonuç.',
    'Amacım bu aracı öğrenmek.',
    'Bu araç yavaş ve kullanışsız; sonuçlar hatalı.',
    'The assistant helped me assess a class assignment.',
    'This assessment is useful for the classroom.',
    'Scunthorpe location data worked well.',
    'This tool is unreliable and too expensive.',
    'The classifier supports code and research.',
    'şık arayüz', 'nice pic', 'sık kullanıyorum', 'mal ve hizmet', 'sıktığım düğme', 'sıkış',
]
source_names = ['server.py', 'comment_policy.json']
source_names += [path.name for path in ROOT.glob('comment_*.py')]
source_names = sorted(set(source_names))
result = {
    'success': False, 'scope': 'Direct HTTP comment blocking, benign false positives and non-destructive rejected edits',
    'provider_requests': 0, 'browser_used': False, 'groups': 0, 'checks_passed': [], 'details': {},
    'source_hashes': {name: hashlib.sha256((ROOT / name).read_bytes()).hexdigest() for name in source_names if (ROOT / name).exists()},
    'harness_sha256': hashlib.sha256(Path(__file__).read_bytes()).hexdigest(),
    'command': [sys.executable, *sys.argv],
}


def save_report():
    result['groups'] = len(result['checks_passed'])
    (OUT / 'results.json').write_text(json.dumps(result, ensure_ascii=False, indent=2) + '\n')


def ok(label, evidence):
    result['checks_passed'].append(label)
    result['details'][label] = evidence
    print('PASS:', label, flush=True)
    save_report()


@contextmanager
def running(moderation):
    with tempfile.TemporaryDirectory(prefix='compass-comment-policy-') as temporary:
        database = Path(temporary) / 'reviews.sqlite3'
        with socket.socket() as listener:
            listener.bind(('127.0.0.1', 0))
            port = listener.getsockname()[1]
        env = {key: value for key, value in os.environ.items() if not key.startswith('AI_COMPASS_') and key != 'PORT'}
        env.update(AI_COMPASS_HOST='127.0.0.1', AI_COMPASS_PORT=str(port), AI_COMPASS_DB=str(database),
            AI_COMPASS_MODERATION=str(int(moderation)), AI_COMPASS_WRITE_IP_LIMIT='1000',
            AI_COMPASS_WRITE_OWNER_LIMIT='1000', AI_COMPASS_READ_IP_LIMIT='1000')
        process = subprocess.Popen([sys.executable, str(ROOT / 'server.py')], cwd=ROOT, env=env,
            stdout=subprocess.DEVNULL, stderr=subprocess.PIPE)

        def request(token=None, payload=None):
            headers = {'Content-Type': 'application/json'}
            if token:
                headers['X-Review-Token'] = token
            data = json.dumps(payload, ensure_ascii=False).encode() if payload is not None else None
            req = urllib.request.Request(f'http://127.0.0.1:{port}/api/reviews', data=data, headers=headers,
                method='POST' if payload is not None else 'GET')
            try:
                response = urllib.request.urlopen(req, timeout=5)
            except urllib.error.HTTPError as error:
                response = error
            with response:
                return response.status, json.loads(response.read())

        try:
            for _ in range(100):
                if process.poll() is not None:
                    raise RuntimeError(process.stderr.read().decode())
                try:
                    with socket.create_connection(('127.0.0.1', port), timeout=.1):
                        break
                except OSError:
                    time.sleep(.025)
            else:
                raise RuntimeError('Test server did not start')
            yield request, database
        finally:
            process.terminate()
            process.wait(timeout=5)
            server_errors = process.stderr.read().decode()
            assert not server_errors, server_errors


def records(database):
    with closing(sqlite3.connect(database)) as connection, connection:
        connection.row_factory = sqlite3.Row
        return [dict(row) for row in connection.execute('SELECT * FROM reviews ORDER BY owner, tool_id')]


def payload(comment, rating=5, categories=None):
    return {'tool_id': TOOL, 'rating': rating, 'categories': categories if categories is not None else {'coding': 4}, 'comment': comment}


failure = None
try:
    for moderation in [False, True]:
        label = 'with approval enabled' if moderation else 'without approval queue'
        with running(moderation) as (request, database):
            original = payload('A useful tool for my project.', rating=5, categories={'coding': 4, 'criterion_speed': 3})
            status, response = request(OWNER, original)
            assert status == 200 and response['status'] == ('pending' if moderation else 'approved'), (status, response)
            original_rows = records(database)
            assert len(original_rows) == 1
            for number, text in enumerate(BLOCKED):
                new_owner = format(1000 + number, '064x')
                before = records(database)
                status, response = request(new_owner, payload(text, rating=2))
                assert status == 422 and response.get('code') == 'comment_blocked', {'comment': text, 'status': status, 'body': response}
                assert records(database) == before, 'Rejected create changed the database: ' + repr(text)
                status, response = request(OWNER, payload(text, rating=1, categories={'data': 2}))
                assert status == 422 and response.get('code') == 'comment_blocked', {'comment': text, 'status': status, 'body': response}
                assert records(database) == original_rows, 'Rejected edit changed the original review: ' + repr(text)
            own = next(row for row in request(OWNER)[1]['reviews'] if row['mine'])
            assert own['comment'] == original['comment'] and own['rating'] == original['rating'] and own['categories'] == original['categories']
            ok('Blocked create/edit requests are rejected before storage ' + label,
                {'blocked_examples': BLOCKED, 'blocked_creates': len(BLOCKED), 'blocked_edits': len(BLOCKED),
                 'whole_database_unchanged': True, 'original_review_still_readable': True})

            for number, text in enumerate(BENIGN):
                token = format(2000 + number, '064x')
                status, response = request(token, payload(text, rating=4))
                assert status == 200, {'comment': text, 'status': status, 'body': response}
                row = next(row for row in request(token)[1]['reviews'] if row['mine'])
                assert row['comment'] == text and row['rating'] == 4, row
            assert len(records(database)) == 1 + len(BENIGN)
            ok('Benign words, ordinary criticism and empty comments remain accepted ' + label,
                {'accepted_examples': BENIGN, 'accepted_count': len(BENIGN)})

            # Simulate an old approved record written before policy enforcement.
            # Display filtering must not rewrite or delete the owner's evidence.
            owner_key = hashlib.sha256(OWNER.encode()).hexdigest()
            with closing(sqlite3.connect(database)) as connection, connection:
                connection.execute("UPDATE reviews SET comment=?, status='approved' WHERE owner=? AND tool_id=?", ('You are an idiot.', owner_key, TOOL))
            legacy_rows = records(database)
            legacy = next(row for row in legacy_rows if row['owner'] == owner_key and row['tool_id'] == TOOL)
            public = request()[1]['reviews']
            assert all(row['review_id'] != legacy['review_id'] for row in public)
            owned = next(row for row in request(OWNER)[1]['reviews'] if row['mine'])
            assert owned['comment'] == 'You are an idiot.' and owned['status'] == 'rejected' and owned.get('comment_blocked') is True, owned
            assert records(database) == legacy_rows, 'Reading a legacy blocked comment changed stored data'
            status, response = request(OWNER, payload('I revised my review politely.', rating=4))
            assert status == 200, response
            revised = next(row for row in request(OWNER)[1]['reviews'] if row['mine'])
            assert revised['review_id'] == legacy['review_id'] and revised['comment'] == 'I revised my review politely.'
            assert revised['status'] == ('pending' if moderation else 'approved') and not revised.get('comment_blocked'), revised
            ok('Historical blocked comments stay stored and owner-editable while hidden publicly ' + label,
                {'public_hidden': True, 'owner_sees_original': True, 'reads_leave_database_unchanged': True,
                 'clean_edit_keeps_review_id': True, 'clean_edit_clears_response_flag': True})
    assert result['source_hashes'] == {name: hashlib.sha256((ROOT / name).read_bytes()).hexdigest() for name in result['source_hashes']}, 'Sources changed during run'
    assert result['harness_sha256'] == hashlib.sha256(Path(__file__).read_bytes()).hexdigest(), 'Harness changed during run'
    result['success'] = True
except Exception as error:
    failure = error
    result['failure'] = {'type': type(error).__name__, 'message': str(error), 'traceback': traceback.format_exc()}
    print('FAIL:', repr(error), flush=True)
save_report()
if failure:
    raise SystemExit(1)
print('PASS:', result['groups'], 'groups; direct API only; zero translation-provider requests', flush=True)
