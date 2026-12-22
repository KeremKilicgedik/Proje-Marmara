"""Real HTTP checks for review ownership, validation, moderation and backup."""
import hashlib
import http.client
import importlib.util
import json
import os
import socket
import sqlite3
from contextlib import closing
import subprocess
import sys
import tempfile
import time
import urllib.error
import urllib.request
import urllib.parse
from contextlib import contextmanager
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))
A, B = 'a' * 64, 'b' * 64
TOOL, OTHER = 'AI-029', 'AI-001'


@contextmanager
def running(db=None, **settings):
    with tempfile.TemporaryDirectory() as directory:
        database = Path(db) if db else Path(directory) / 'reviews.sqlite3'
        with socket.socket() as listener:
            listener.bind(('127.0.0.1', 0))
            port = listener.getsockname()[1]
        env = {k:v for k,v in os.environ.items() if not k.startswith('AI_COMPASS_') and k != 'PORT'}
        env.update(AI_COMPASS_PORT=str(port), AI_COMPASS_HOST='127.0.0.1', AI_COMPASS_DB=str(database),
                   AI_COMPASS_WRITE_IP_LIMIT='300', AI_COMPASS_WRITE_OWNER_LIMIT='200', AI_COMPASS_READ_IP_LIMIT='300')
        env.update({f'AI_COMPASS_{key}':str(value) for key,value in settings.items()})
        process = subprocess.Popen([sys.executable, 'server.py'], cwd=ROOT, env=env, stdout=subprocess.DEVNULL, stderr=subprocess.PIPE)

        def request(token=None, body=None, path='/api/reviews', raw=None, headers=None, method=None):
            req_headers = {'Content-Type':'application/json'}
            if token:
                req_headers['X-Review-Token'] = token
            req_headers.update(headers or {})
            payload = raw if raw is not None else json.dumps(body).encode() if body is not None else None
            req = urllib.request.Request(f'http://127.0.0.1:{port}' + path, data=payload, headers=req_headers, method=method)
            try:
                response = urllib.request.urlopen(req, timeout=4)
            except urllib.error.HTTPError as exc:
                response = exc
            with response:
                data = response.read()
                try:
                    data = json.loads(data)
                except (ValueError, UnicodeError):
                    pass
                return response.status, data, response.headers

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
                raise RuntimeError('Server did not start')
            yield request, database, port
        finally:
            process.terminate()
            process.wait(timeout=5)
            errors = process.stderr.read().decode()
            if errors:
                raise AssertionError(errors)


def review(tool=TOOL, rating=5, comment='Bir yorum'):
    return {'tool_id':tool, 'rating':rating, 'categories':{'coding':5, 'criterion_speed':4}, 'comment':comment}


def cli(script, *arguments):
    return subprocess.run([sys.executable, str(ROOT / 'scripts' / script), *map(str, arguments)], cwd=ROOT, capture_output=True, text=True, timeout=10)


def standard_checks():
    with running(SOCKET_TIMEOUT=1) as (request, database, port):
        assert request(A, review(comment='First <script>'))[:2] == (200, {'ok':True, 'status':'approved'})
        assert request(B)[1]['reviews'][0]['mine'] is False
        own = request(A)[1]['reviews'][0]
        assert own['mine'] is True and own['status'] == 'approved'
        identifier = own['review_id']
        assert request(B, review(rating=3))[0] == 200
        rows = request()[1]['reviews']
        assert len(rows) == 2 and sum(row['rating'] for row in rows) == 8
        assert not any('owner' in row or 'token' in row or 'ip' in row for row in rows)
        assert A not in json.dumps(rows) and B not in json.dumps(rows)
        assert request(A, review(comment='Edited'))[0] == 200
        assert next(row for row in request(A)[1]['reviews'] if row['mine'])['review_id'] == identifier
        assert request(B, {'tool_id':TOOL, 'delete':True})[0] == 200
        assert len(request()[1]['reviews']) == 1
        for invalid in [review(rating=6), review(rating=True), review(tool='AI-045'), review(comment='x'*501), [],
                        {'tool_id':TOOL, 'rating':5, 'categories':{'invented':5}}]:
            assert request(A, invalid)[0] == 400, invalid
        assert request(A, raw=b'{')[0] == 400
        assert request(A, raw=b'\xff')[0] == 400
        assert request(A, raw=b' ' * 16385)[0] == 413
        assert request(A, review(), headers={'Content-Type':'text/plain'})[0] == 415
        assert request('invalid-token', review())[0] == 403
        assert request(A, review(), headers={'Origin':'https://foreign.example'})[0] == 403
        assert request(A, review(), headers={'Origin':'null'})[0] == 403
        for site in ('cross-site','same-site'):
            assert request(A, review(), headers={'Sec-Fetch-Site':site})[0] == 403
        assert request(A, review(), headers={'Origin':f'http://127.0.0.1:{port}', 'Sec-Fetch-Site':'same-origin'})[0] == 200
        for path in ('/.community.sqlite3','/server.py','/assets/../server.py','/assets/%2e%2e/data.json','/%2e%2e/server.py','/scripts/moderate_reviews.py'):
            assert request(path=path)[0] == 404, path
        assert request(path='/.community.sqlite3', method='HEAD')[0] == 404
        assert request(path='/')[0] == 200
        # Invalid absolute targets must receive a response, not escape the
        # handler's URL parser and produce a worker traceback.
        for method in ('GET', 'HEAD', 'POST'):
            with socket.create_connection(('127.0.0.1', port), timeout=3) as client:
                client.sendall((f'{method} http://[invalid/ HTTP/1.1\r\n'
                                f'Host: 127.0.0.1:{port}\r\nConnection: close\r\n\r\n').encode())
                chunks = []
                while True:
                    chunk = client.recv(4096)
                    if not chunk:
                        break
                    chunks.append(chunk)
                response = b''.join(chunks)
                assert response.split(b'\r\n', 1)[0].split()[1] == b'400', (method, response)
                if method == 'HEAD':
                    assert response.split(b'\r\n\r\n', 1)[1] == b''
        assert request()[0] == 200
        asset = next((ROOT/'assets').rglob('*.svg')).relative_to(ROOT).as_posix()
        assert request(path='/' + urllib.parse.quote(asset))[0] == 200
        # An incomplete request cannot hold its worker indefinitely while idle.
        with socket.create_connection(('127.0.0.1', port), timeout=3) as client:
            client.sendall((f'POST /api/reviews HTTP/1.1\r\nHost: 127.0.0.1:{port}\r\nContent-Type: application/json\r\nX-Review-Token: {A}\r\nContent-Length: 20\r\n\r\n{{').encode())
            assert b'408' in client.recv(4096)
        for length_headers in ('Content-Length: 2\r\nContent-Length: 2\r\n', 'Transfer-Encoding: chunked\r\n', ''):
            connection = http.client.HTTPConnection('127.0.0.1', port, timeout=3)
            connection.putrequest('POST', '/api/reviews')
            connection.putheader('Content-Type','application/json')
            connection.putheader('X-Review-Token',A)
            for line in length_headers.splitlines():
                key,value = line.split(':',1)
                connection.putheader(key,value.strip())
            connection.endheaders(b'{}')
            assert connection.getresponse().status == 400
            connection.close()
    print('PASS ownership, stable IDs, validation, request framing, malformed targets, timeout, origin and private-file protection')


def rate_checks():
    with running(WRITE_OWNER_LIMIT=2, WRITE_IP_LIMIT=10) as (request, _, __):
        assert request(A, review())[0] == 200
        assert request(A, review())[0] == 200
        code, data, headers = request(A, review())
        assert code == 429 and int(headers['Retry-After']) >= 1 and data['retry_after'] >= 1
        assert request(B, review())[0] == 200
    with running(WRITE_IP_LIMIT=3) as (request, _, __):
        for token in ('a','b','c'):
            assert request(token*64, review())[0] == 200
        assert request('d'*64, review(), headers={'X-Forwarded-For':'198.51.100.9'})[0] == 429
    with running(READ_IP_LIMIT=2) as (request, _, __):
        assert request()[0] == 200
        assert request()[0] == 200
        assert request()[0] == 429
    spec = importlib.util.spec_from_file_location('compass_server_test', ROOT/'server.py')
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    module.RATE_BUCKETS = 64
    limiter = module.RateLimiter()
    for number in range(64):
        assert limiter.allow([(str(number),1)]) == 0
    assert limiter.allow([('new',1)]) > 0
    assert limiter.allow([('0',1)]) > 0 and len(limiter.buckets) == 64
    print('PASS owner/IP/read limits, Retry-After, spoofed forwarding ignored, bounded identity cache')


def moderation_checks():
    with tempfile.TemporaryDirectory() as directory:
        database = Path(directory)/'legacy.sqlite3'
        with closing(sqlite3.connect(database)) as connection, connection:
            connection.execute('CREATE TABLE reviews(owner TEXT NOT NULL, tool_id TEXT NOT NULL, rating INTEGER NOT NULL, categories TEXT NOT NULL, comment TEXT NOT NULL, updated_at TEXT NOT NULL, PRIMARY KEY(owner,tool_id))')
            connection.execute('INSERT INTO reviews VALUES(?,?,?,?,?,?)',(hashlib.sha256(B.encode()).hexdigest(),TOOL,4,'{}','Legacy','2026-01-01T00:00:00Z'))
        with running(db=database, MODERATION=1) as (request, _, __):
            initial = request()[1]
            assert initial['config']['moderation_enabled'] is True
            assert len(initial['reviews']) == 1 and initial['reviews'][0]['status'] == 'approved'
            assert request(A, review(OTHER))[1]['status'] == 'pending'
            assert len(request()[1]['reviews']) == 1
            pending = next(row for row in request(A)[1]['reviews'] if row['mine'])
            assert pending['status'] == 'pending'
            identifier = pending['review_id']
            result = cli('moderate_reviews.py','--db',database,'list')
            assert result.returncode == 0, result.stderr
            listing = json.loads(result.stdout)['reviews']
            assert len(listing) == 1 and listing[0]['review_id'] == identifier and 'owner' not in listing[0]
            result = cli('moderate_reviews.py','--db',database,'approve',identifier)
            assert result.returncode == 0, result.stderr
            assert len(request()[1]['reviews']) == 2
            assert request(A, review(OTHER,comment='Needs another review'))[1]['status'] == 'pending'
            assert len(request()[1]['reviews']) == 1
            result = cli('moderate_reviews.py','--db',database,'reject',identifier,'--note','Lütfen düzenleyin.')
            assert result.returncode == 0, result.stderr
            rejected = next(row for row in request(A)[1]['reviews'] if row['mine'])
            assert rejected['review_id'] == identifier and rejected['status'] == 'rejected'
            assert rejected['moderation_note'] == 'Lütfen düzenleyin.'
            assert len(request(B)[1]['reviews']) == 1
            assert request(B, {'tool_id':OTHER,'delete':True})[0] == 200
            assert len(request(A)[1]['reviews']) == 2
            backup = Path(directory)/'saved.sqlite3'
            result = cli('backup_reviews.py',backup,'--db',database)
            assert result.returncode == 0, result.stderr
            assert json.loads(result.stdout)['integrity_check'] == 'ok'
            with closing(sqlite3.connect(backup)) as connection, connection:
                assert connection.execute('PRAGMA integrity_check').fetchone()[0] == 'ok'
                assert connection.execute('SELECT COUNT(*) FROM reviews').fetchone()[0] == 2
                assert connection.execute('SELECT status FROM reviews WHERE review_id=?',(identifier,)).fetchone()[0] == 'rejected'
            assert cli('backup_reviews.py',backup,'--db',database).returncode != 0
            assert cli('backup_reviews.py',ROOT/'assets'/'should-not-exist.sqlite3','--db',database).returncode != 0
            assert request(A, {'tool_id':OTHER,'delete':True})[0] == 200
            assert len(request(A)[1]['reviews']) == 1
    print('PASS legacy migration, pending/approved/rejected visibility, local moderation, online backup integrity')


def proxy_checks():
    with running(TRUST_PROXY=1, PUBLIC_ORIGIN='https://compass.example.com', WRITE_IP_LIMIT=1) as (request, _, __):
        headers = {'Host':'compass.example.com', 'Origin':'https://compass.example.com', 'X-Forwarded-Proto':'https', 'X-Forwarded-For':'198.51.100.1'}
        assert request(A, review(), headers=headers)[0] == 200
        assert request(B, review(), headers=headers)[0] == 429
        headers['X-Forwarded-For'] = '198.51.100.2'
        assert request(B, review(), headers=headers)[0] == 200
        headers['Host'] = 'foreign.example'
        assert request(headers=headers)[0] == 403
    print('PASS explicitly trusted loopback proxy and fixed public origin')


if __name__ == '__main__':
    standard_checks()
    rate_checks()
    moderation_checks()
    proxy_checks()
    print('ALL COMMUNITY API CHECKS PASSED')
