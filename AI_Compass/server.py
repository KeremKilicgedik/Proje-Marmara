"""Local, account-free AI Compass demo. Python 3.9+, standard library only."""
import json, sqlite3, re, os
from pathlib import Path
from http.server import HTTPServer, SimpleHTTPRequestHandler
from urllib.parse import urlparse, parse_qs
from functools import partial
from contextlib import contextmanager

ROOT = Path(__file__).resolve().parent
DB = Path(os.environ.get('AI_COMPASS_DB', str(Path.home()/'.ai-compass'/'reviews.sqlite3'))).expanduser()
DB.parent.mkdir(parents=True, exist_ok=True)
TOOLS = {t['id']: t for t in json.loads((ROOT/'data.json').read_text(encoding='utf-8-sig'))}
CATEGORIES = {t['category_id'] for t in TOOLS.values()} | {'criterion_interface','criterion_quality','criterion_speed','criterion_free'}
LOGO_FILES = {'/' + t['logo'] for t in TOOLS.values() if isinstance(t.get('logo'),str) and t['logo'].startswith('assets/logos/')}
STATIC = {'/','/index.html','/style.css','/app.js','/data.json','/statistics.json'} | LOGO_FILES
PORT = 8000

@contextmanager
def connect():
    conn = sqlite3.connect(DB)
    conn.row_factory = sqlite3.Row
    conn.execute('PRAGMA foreign_keys = ON')
    try:
        with conn:
            yield conn
    finally:
        conn.close()

with connect() as db:
    db.executescript('''
    CREATE TABLE IF NOT EXISTS reviews (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        tool_id TEXT NOT NULL, reviewer TEXT NOT NULL,
        nickname TEXT NOT NULL, rating INTEGER NOT NULL CHECK(rating BETWEEN 1 AND 5),
        comment TEXT NOT NULL, created_at TEXT DEFAULT CURRENT_TIMESTAMP,
        UNIQUE(tool_id, reviewer));
    CREATE TABLE IF NOT EXISTS category_ratings (
        review_id INTEGER NOT NULL REFERENCES reviews(id) ON DELETE CASCADE,
        category TEXT NOT NULL, rating INTEGER NOT NULL CHECK(rating BETWEEN 1 AND 5),
        PRIMARY KEY(review_id, category));
    ''')

def rollup(rows):
    return [dict(r) for r in rows]

class Handler(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass
    def send_json(self, data, status=200):
        body = json.dumps(data, ensure_ascii=False).encode('utf-8')
        self.send_response(status)
        self.send_header('Content-Type','application/json; charset=utf-8')
        self.send_header('Cache-Control','no-store')
        self.send_header('X-Content-Type-Options','nosniff')
        self.send_header('Content-Length',str(len(body)))
        self.end_headers()
        self.wfile.write(body)
    def do_HEAD(self):
        if urlparse(self.path).path not in STATIC:
            return self.send_error(404)
        return super().do_HEAD()
    def do_GET(self):
        url = urlparse(self.path)
        if url.path == '/api/ratings':
            with connect() as db:
                overall = rollup(db.execute('SELECT tool_id, COUNT(*) AS count, AVG(rating) AS average FROM reviews GROUP BY tool_id'))
                cats = rollup(db.execute('''SELECT r.tool_id, c.category, COUNT(*) AS count, AVG(c.rating) AS average
                   FROM category_ratings c JOIN reviews r ON r.id=c.review_id GROUP BY r.tool_id,c.category'''))
            return self.send_json({'overall':overall,'categories':cats})
        if url.path == '/api/reviews':
            tool_id = parse_qs(url.query).get('tool_id',[''])[0]
            if tool_id not in TOOLS:
                return self.send_json({'error':'invalid_tool'},404)
            with connect() as db:
                summary = dict(db.execute('SELECT COUNT(*) AS count, AVG(rating) AS average FROM reviews WHERE tool_id=?',(tool_id,)).fetchone())
                reviews = []
                for row in db.execute('SELECT id,nickname,rating,comment,created_at FROM reviews WHERE tool_id=? ORDER BY created_at DESC,id DESC LIMIT 100',(tool_id,)):
                    item = dict(row)
                    item['categories'] = {r['category']:r['rating'] for r in db.execute('SELECT category,rating FROM category_ratings WHERE review_id=?',(item.pop('id'),))}
                    reviews.append(item)
                cats = rollup(db.execute('''SELECT c.category, COUNT(*) AS count, AVG(c.rating) AS average FROM category_ratings c JOIN reviews r ON r.id=c.review_id WHERE r.tool_id=? GROUP BY c.category''',(tool_id,)))
            return self.send_json({**summary,'reviews':reviews,'categories':cats})
        if url.path in STATIC:
            return super().do_GET()
        return self.send_error(404)
    def do_POST(self):
        if urlparse(self.path).path not in ('/api/reviews','/api/reviews/delete'):
            return self.send_json({'error':'invalid_route'},404)
        # Only accept same-origin browser requests to this local demo.
        if self.headers.get('Origin') not in (None, f'http://localhost:{PORT}', f'http://127.0.0.1:{PORT}'):
            return self.send_json({'error':'invalid_origin'},403)
        if self.headers.get('Content-Type','').split(';')[0] != 'application/json':
            return self.send_json({'error':'invalid_type'},415)
        try:
            length=int(self.headers.get('Content-Length','0'))
            if not 0 < length <= 16384: raise ValueError()
            data=json.loads(self.rfile.read(length))
            tool_id, reviewer=data['tool_id'],data['reviewer']
            if tool_id not in TOOLS or not re.fullmatch(r'[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}',reviewer): raise ValueError()
            if self.path=='/api/reviews/delete':
                with connect() as db:
                    db.execute('DELETE FROM reviews WHERE tool_id=? AND reviewer=?',(tool_id,reviewer))
                return self.send_json({'success':True})
            rating=data['rating']; nickname=data.get('nickname','').strip(); comment=data.get('comment','').strip(); cats=data.get('categories',{})
            if type(rating) is not int or not 1<=rating<=5 or len(nickname)>30 or len(comment)>500: raise ValueError()
            if not isinstance(cats,dict) or not all(k in CATEGORIES and type(v) is int and 1<=v<=5 for k,v in cats.items()): raise ValueError()
        except (ValueError,KeyError,TypeError,AttributeError,UnicodeError):
            return self.send_json({'error':'invalid_review'},400)
        with connect() as db:
            db.execute('''INSERT INTO reviews(tool_id,reviewer,nickname,rating,comment) VALUES(?,?,?,?,?)
                ON CONFLICT(tool_id,reviewer) DO UPDATE SET nickname=excluded.nickname,rating=excluded.rating,comment=excluded.comment,created_at=CURRENT_TIMESTAMP''',(tool_id,reviewer,nickname,rating,comment))
            rid=db.execute('SELECT id FROM reviews WHERE tool_id=? AND reviewer=?',(tool_id,reviewer)).fetchone()['id']
            db.execute('DELETE FROM category_ratings WHERE review_id=?',(rid,))
            db.executemany('INSERT INTO category_ratings(review_id,category,rating) VALUES(?,?,?)',[(rid,k,v) for k,v in cats.items()])
        self.send_json({'success':True})

if __name__=='__main__':
    print(f'AI Compass: http://localhost:{PORT}\nDatabase: {DB}',flush=True)
    HTTPServer(('127.0.0.1',PORT),partial(Handler,directory=str(ROOT))).serve_forever()
