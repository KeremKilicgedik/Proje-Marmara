"""AI Compass static server and anonymous reviews; standard library only.

Use the documented HTTPS reverse proxy for public deployment. In-process
limits reduce ordinary spam; they are not a DDoS defence.
"""
import gzip
import hashlib
import ipaddress
import json
import math
import os
import re
import socket
import sqlite3
import threading
import time
import uuid
from collections import OrderedDict
from contextlib import contextmanager
from datetime import datetime, timezone
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import unquote, urlsplit

from comment_moderation import POLICY_VERSION, comment_blocked
from translation_service import TranslationError, TranslationService

ROOT = Path(__file__).resolve().parent
DB = Path(os.environ.get("AI_COMPASS_DB", str(ROOT / ".community.sqlite3")))
TOOLS = json.loads((ROOT / "data.json").read_text(encoding="utf-8"))
IDS = {t["id"] for t in TOOLS}
CATEGORIES = {t["category_id"] for t in TOOLS}
CRITERIA = {"criterion_interface", "criterion_quality", "criterion_speed", "criterion_free"}
ALLOWED = CATEGORIES | CRITERIA
MODERATION = os.environ.get("AI_COMPASS_MODERATION", "0") == "1"
TRUST_PROXY = os.environ.get("AI_COMPASS_TRUST_PROXY", "0") == "1"
PUBLIC_ORIGIN = os.environ.get("AI_COMPASS_PUBLIC_ORIGIN", "").rstrip("/")
BODY_MAX, COMMENT_MAX = 16384, 500
TRANSLATOR = TranslationService(os.environ.get("AI_COMPASS_TRANSLATE_URL", ""), os.environ.get("AI_COMPASS_TRANSLATE_KEY", ""))


def setting(name, default, minimum=1, maximum=10000):
    value = int(os.environ.get(name, default))
    if not minimum <= value <= maximum:
        raise ValueError(f"{name} must be between {minimum} and {maximum}")
    return value


WRITE_IP_LIMIT = setting("AI_COMPASS_WRITE_IP_LIMIT", 30)
WRITE_OWNER_LIMIT = setting("AI_COMPASS_WRITE_OWNER_LIMIT", 12)
READ_IP_LIMIT = setting("AI_COMPASS_READ_IP_LIMIT", 120)
TRANSLATE_IP_LIMIT = setting("AI_COMPASS_TRANSLATE_IP_LIMIT", 20)
TRANSLATE_OWNER_LIMIT = setting("AI_COMPASS_TRANSLATE_OWNER_LIMIT", 10)
RATE_WINDOW = setting("AI_COMPASS_RATE_WINDOW", 60, maximum=3600)
SOCKET_TIMEOUT = setting("AI_COMPASS_SOCKET_TIMEOUT", 10, maximum=60)
RATE_BUCKETS = setting("AI_COMPASS_RATE_BUCKETS", 4096, minimum=64, maximum=65536)


@contextmanager
def connect():
    conn = sqlite3.connect(DB, timeout=10)
    conn.row_factory = sqlite3.Row
    try:
        with conn:
            yield conn
    finally:
        conn.close()


def initialize():
    if DB.resolve().is_relative_to((ROOT / 'assets').resolve()):
        raise ValueError('AI_COMPASS_DB cannot point into the public assets directory')
    DB.parent.mkdir(parents=True, exist_ok=True)
    with connect() as conn:
        conn.execute("""CREATE TABLE IF NOT EXISTS reviews(
            owner TEXT NOT NULL, tool_id TEXT NOT NULL, rating INTEGER NOT NULL,
            categories TEXT NOT NULL, comment TEXT NOT NULL, updated_at TEXT NOT NULL,
            PRIMARY KEY(owner,tool_id))""")
        columns = {row["name"] for row in conn.execute("PRAGMA table_info(reviews)")}
        migrations = {
            "review_id": "TEXT",
            "status": "TEXT NOT NULL DEFAULT 'approved' CHECK(status IN ('approved','pending','rejected'))",
            "moderated_at": "TEXT",
            "moderation_note": "TEXT NOT NULL DEFAULT ''",
        }
        for name, declaration in migrations.items():
            if name not in columns:
                conn.execute(f"ALTER TABLE reviews ADD COLUMN {name} {declaration}")
        for row in conn.execute("SELECT rowid FROM reviews WHERE review_id IS NULL").fetchall():
            conn.execute("UPDATE reviews SET review_id=? WHERE rowid=?", (uuid.uuid4().hex, row["rowid"]))
        conn.execute("CREATE UNIQUE INDEX IF NOT EXISTS reviews_public_id ON reviews(review_id)")
        conn.execute("CREATE INDEX IF NOT EXISTS reviews_status_date ON reviews(status, updated_at)")
    try:
        DB.chmod(0o600)
    except OSError:
        pass


class RateLimiter:
    """Fixed windows, thread safe and bounded in memory."""
    def __init__(self):
        self.lock = threading.Lock()
        self.buckets = OrderedDict()

    def allow(self, keys):
        now = time.monotonic()
        with self.lock:
            for key in list(self.buckets):
                if now - self.buckets[key][0] >= RATE_WINDOW:
                    del self.buckets[key]
            for key, limit in keys:
                start, count = self.buckets.get(key, (now, 0))
                if count >= limit:
                    return max(1, math.ceil(RATE_WINDOW - (now - start)))
            # Do not evict live buckets: identity flooding must not reset limits.
            missing = sum(key not in self.buckets for key, _ in keys)
            if len(self.buckets) + missing > RATE_BUCKETS:
                return RATE_WINDOW
            for key, _ in keys:
                start, count = self.buckets.get(key, (now, 0))
                self.buckets[key] = (start, count + 1)
            return 0


LIMITER = RateLimiter()


def normalized_origin(value):
    try:
        parsed = urlsplit(value)
        if parsed.scheme not in ("http", "https") or not parsed.hostname:
            return None
        if parsed.username or parsed.password or parsed.path not in ("", "/") or parsed.query or parsed.fragment:
            return None
        port = parsed.port or (443 if parsed.scheme == "https" else 80)
        return parsed.scheme, parsed.hostname.lower(), port
    except (ValueError, TypeError):
        return None


if PUBLIC_ORIGIN and not normalized_origin(PUBLIC_ORIGIN):
    raise ValueError("AI_COMPASS_PUBLIC_ORIGIN must be an http(s) origin without a path")


class CompassServer(ThreadingHTTPServer):
    # Allow simultaneous font, image and catalogue requests during startup.
    request_queue_size = 64


class Handler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(ROOT), **kwargs)

    def setup(self):
        super().setup()
        self.connection.settimeout(SOCKET_TIMEOUT)

    def log_message(self, *args):
        pass

    def end_headers(self):
        self.send_header("X-Content-Type-Options", "nosniff")
        self.send_header("Referrer-Policy", "no-referrer")
        self.send_header("X-Frame-Options", "DENY")
        self.send_header("Cross-Origin-Resource-Policy", "same-origin")
        super().end_headers()

    def reply(self, status, data, retry_after=None):
        payload = json.dumps(data, ensure_ascii=False).encode()
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Cache-Control", "no-store")
        self.send_header("Content-Length", str(len(payload)))
        if retry_after is not None:
            self.send_header("Retry-After", str(retry_after))
        self.end_headers()
        try:
            self.wfile.write(payload)
        except (BrokenPipeError, ConnectionResetError, socket.timeout):
            pass

    def trusted_proxy(self):
        return TRUST_PROXY and ipaddress.ip_address(self.client_address[0]).is_loopback

    def client_key(self):
        address = self.client_address[0]
        if self.trusted_proxy():
            # Caddy sample overwrites this header with the direct client's address.
            try:
                address = str(ipaddress.ip_address(self.headers.get("X-Forwarded-For", "")))
            except ValueError:
                pass
        return address

    def owner(self):
        token = self.headers.get("X-Review-Token", "")
        return hashlib.sha256(token.encode()).hexdigest() if re.fullmatch(r"[a-f0-9]{64}", token) else None

    def same_origin(self):
        if self.headers.get("Sec-Fetch-Site", "").lower() in ("cross-site", "same-site"):
            return False
        scheme = "https" if self.trusted_proxy() and self.headers.get("X-Forwarded-Proto") == "https" else "http"
        expected = normalized_origin(PUBLIC_ORIGIN or f"{scheme}://{self.headers.get('Host', '')}")
        if expected is None:
            return False
        if PUBLIC_ORIGIN and normalized_origin(f"{expected[0]}://{self.headers.get('Host', '')}") != expected:
            return False
        origin = self.headers.get("Origin")
        return not origin or normalized_origin(origin) == expected

    def limit(self, write=False, owner=None, translation=False):
        kind = "translate" if translation else "write" if write else "read"
        ip_limit = TRANSLATE_IP_LIMIT if translation else WRITE_IP_LIMIT if write else READ_IP_LIMIT
        keys = [(f"{kind}:ip:{self.client_key()}", ip_limit)]
        if owner and (write or translation):
            keys.append((f"{kind}:owner:{owner}", TRANSLATE_OWNER_LIMIT if translation else WRITE_OWNER_LIMIT))
        retry = LIMITER.allow(keys)
        if retry:
            self.reply(429, {"error": "rate limit", "retry_after": retry}, retry)
        return bool(retry)

    def review_list(self):
        if not self.same_origin():
            return self.reply(403, {"error": "origin"})
        if self.limit():
            return
        owner = self.owner()
        try:
            with connect() as conn:
                rows = conn.execute("SELECT * FROM reviews WHERE status='approved' OR owner=? ORDER BY updated_at DESC", (owner or "",)).fetchall()
            reviews = []
            for row in rows:
                if row["tool_id"] not in IDS:
                    continue
                mine = bool(owner and owner == row["owner"])
                blocked = comment_blocked(row["comment"])
                if blocked and not mine:
                    continue
                item = dict(review_id=row["review_id"], tool_id=row["tool_id"], rating=row["rating"], categories=json.loads(row["categories"]), comment=row["comment"], updated_at=row["updated_at"], mine=mine, status=row["status"])
                if blocked:
                    # Old records stay intact in SQLite. Only their author
                    # receives them for correction; do not publish or count
                    # them as approved while the current policy blocks them.
                    item["status"] = "rejected"
                    item["comment_blocked"] = True
                if mine and row["moderation_note"]:
                    item["moderation_note"] = row["moderation_note"]
                reviews.append(item)
            self.reply(200, {"reviews": reviews, "config": {"moderation_enabled": MODERATION, "comment_max_length": COMMENT_MAX, "comment_policy_version": POLICY_VERSION, "translation_enabled": TRANSLATOR.available}})
        except sqlite3.Error:
            self.reply(503, {"error": "storage unavailable"})

    def translate_review(self, body, owner):
        review_id, text, target = body.get("review_id"), body.get("text"), body.get("target")
        if (not isinstance(review_id, str) or not re.fullmatch(r"[a-f0-9]{32}", review_id)
                or not isinstance(text, str) or target not in ("tr", "en")
                or ("direction" in body and body["direction"] != "opposite")):
            raise ValueError()
        text = text.replace("\r\n", "\n").replace("\r", "\n")
        if not text.strip() or len(text) > COMMENT_MAX:
            raise ValueError()
        with connect() as conn:
            row = conn.execute("SELECT owner,tool_id,status,comment FROM reviews WHERE review_id=?", (review_id,)).fetchone()
        if not row or row["tool_id"] not in IDS or (row["status"] != "approved" and row["owner"] != owner):
            return self.reply(404, {"error": "review unavailable", "code": "review_unavailable"})
        original = row["comment"].replace("\r\n", "\n").replace("\r", "\n")
        if row["owner"] != owner and comment_blocked(original):
            return self.reply(404, {"error": "review unavailable", "code": "review_unavailable"})
        if text not in original:
            return self.reply(400, {"error": "text does not match review", "code": "translation_text_mismatch"})
        if comment_blocked(text):
            return self.reply(422, {"error": "comment blocked", "code": "comment_blocked"})
        try:
            result = TRANSLATOR.translate(text, target)
            if body.get("direction") == "opposite":
                source = result["sourceLanguage"].lower().split("-")[0]
                if source in ("tr", "en") and source == target:
                    # The hint may be wrong. Correct it once using the
                    # provider's detected source, never the site's language.
                    result = TRANSLATOR.translate(text, "en" if source == "tr" else "tr")
                    source = result["sourceLanguage"].lower().split("-")[0]
                translated = result["translatedText"].replace("\r\n", "\n").replace("\r", "\n").strip()
                if source not in ("tr", "en") or source == result["targetLanguage"] or translated == text.strip():
                    return self.reply(409, {"error": "source language required", "code": "translation_needs_language",
                                            "sourceLanguage": source if source in ("tr", "en") else ""})
        except TranslationError as error:
            return self.reply(error.status, {"error": "translation unavailable", "code": error.code})
        return self.reply(200, result)

    def request_path(self):
        try:
            return urlsplit(self.path).path
        except ValueError:
            self.send_error(400, "Invalid request target")
            return None

    def static_allowed(self, path):
        path = unquote(path)
        if path in {"/", "/index.html", "/style.css", "/app.js", "/data.json", "/statistics.json", "/comment_policy.json", "/ONIZLEME.html"}:
            return True
        if not path.startswith("/assets/") or "\\" in path or "\x00" in path:
            return False
        target = (ROOT / path.lstrip("/")).resolve()
        return target.is_relative_to((ROOT / "assets").resolve()) and target.is_file()

    def do_GET(self):
        path = self.request_path()
        if path is None:
            return
        if path == "/api/reviews":
            return self.review_list()
        if not self.static_allowed(path):
            return self.send_error(404)
        if path.startswith("/assets/translation/") and path.endswith((".gz", "/language-detector.js")) and self.headers.get("Range"):
            asset = (ROOT / unquote(path).lstrip("/")).resolve()
            size = asset.stat().st_size
            match = re.fullmatch(r"bytes=(\d{1,12})-(\d{1,12})", self.headers["Range"])
            if not match:
                return self.send_error(416)
            start, end = map(int, match.groups())
            end = min(end, size - 1)
            if start > end:
                return self.send_error(416)
            self.send_response(206)
            self.send_header("Content-Type", "application/gzip" if path.endswith(".gz") else "text/javascript")
            self.send_header("Content-Range", f"bytes {start}-{end}/{size}")
            self.send_header("Content-Length", str(end - start + 1))
            self.end_headers()
            with asset.open("rb") as stream:
                stream.seek(start)
                self.wfile.write(stream.read(end - start + 1))
            return
        # Compress large text assets in transit. Models are already gzipped.
        if path in ("/style.css", "/assets/translation/language-detector.js", "/app.js", "/statistics.json", "/data.json") and "gzip" in self.headers.get("Accept-Encoding", ""):
            asset = ROOT / path[1:]
            payload = gzip.compress(asset.read_bytes(), compresslevel=4)
            self.send_response(200)
            self.send_header("Content-Type", self.guess_type(str(asset)))
            self.send_header("Content-Encoding", "gzip")
            self.send_header("Vary", "Accept-Encoding")
            self.send_header("Content-Length", str(len(payload)))
            self.end_headers()
            try:
                for offset in range(0, len(payload), 32768):
                    self.wfile.write(payload[offset:offset + 32768])
            except (BrokenPipeError, ConnectionResetError, socket.timeout):
                self.close_connection = True
            return
        return super().do_GET()

    def do_HEAD(self):
        path = self.request_path()
        if path is None:
            return
        if not self.static_allowed(path):
            return self.send_error(404)
        return super().do_HEAD()

    def do_POST(self):
        path = self.request_path()
        if path is None:
            return
        if path not in ("/api/reviews", "/api/translate"):
            return self.reply(404, {"error": "not found"})
        translating = path == "/api/translate"
        owner = self.owner()
        if self.limit(write=not translating, owner=owner, translation=translating):
            return
        if not owner:
            return self.reply(403, {"error": "invalid token"})
        if not self.same_origin():
            return self.reply(403, {"error": "origin"})
        if self.headers.get_content_type() != "application/json":
            return self.reply(415, {"error": "JSON required"})
        if self.headers.get("Transfer-Encoding") or len(self.headers.get_all("Content-Length", [])) != 1:
            return self.reply(400, {"error": "invalid framing"})
        try:
            size = int(self.headers["Content-Length"])
            if not 0 < size <= BODY_MAX:
                # Drain small overflows so Windows can deliver the 413 before closing.
                self.close_connection = True
                if BODY_MAX < size <= 2 * BODY_MAX:
                    self.rfile.read(size)
                return self.reply(413, {"error": "body size"})
            raw = self.rfile.read(size)
            if len(raw) != size:
                return self.reply(400, {"error": "incomplete body"})
            body = json.loads(raw)
            if not isinstance(body, dict):
                raise ValueError()
            if translating:
                return self.translate_review(body, owner)
            tool_id = body.get("tool_id")
            if not isinstance(tool_id, str) or tool_id not in IDS:
                raise ValueError()
            if body.get("delete") is True:
                with connect() as conn:
                    conn.execute("DELETE FROM reviews WHERE owner=? AND tool_id=?", (owner, tool_id))
                return self.reply(200, {"ok": True})
            rating, categories, comment = body.get("rating"), body.get("categories", {}), body.get("comment", "")
            if type(rating) is not int or not 1 <= rating <= 5 or not isinstance(categories, dict) or not isinstance(comment, str) or len(comment) > COMMENT_MAX:
                raise ValueError()
            if any(key not in ALLOWED or type(value) is not int or not 1 <= value <= 5 for key, value in categories.items()):
                raise ValueError()
            if comment_blocked(comment):
                return self.reply(422, {"error": "comment blocked", "code": "comment_blocked"})
            status = "pending" if MODERATION else "approved"
            with connect() as conn:
                conn.execute("""INSERT INTO reviews(owner,tool_id,rating,categories,comment,updated_at,review_id,status,moderation_note)
                    VALUES(?,?,?,?,?,?,?,?,?) ON CONFLICT(owner,tool_id) DO UPDATE SET
                    rating=excluded.rating,categories=excluded.categories,comment=excluded.comment,
                    updated_at=excluded.updated_at,status=excluded.status,moderated_at=NULL,moderation_note='' """,
                    (owner, tool_id, rating, json.dumps(categories), comment.strip(), datetime.now(timezone.utc).isoformat(), uuid.uuid4().hex, status, ""))
            self.reply(200, {"ok": True, "status": status})
        except (ValueError, TypeError, UnicodeError):
            self.reply(400, {"error": "invalid translation", "code": "invalid_translation"} if translating else {"error": "invalid review"})
        except (socket.timeout, TimeoutError):
            self.close_connection = True
            self.reply(408, {"error": "request timeout"})
        except sqlite3.Error:
            self.reply(503, {"error": "storage unavailable"})


if __name__ == "__main__":
    initialize()
    port = int(os.environ.get("PORT", os.environ.get("AI_COMPASS_PORT", "8000")))
    host = os.environ.get("AI_COMPASS_HOST", "127.0.0.1")
    with CompassServer((host, port), Handler) as server:
        print(f"AI Compass: http://{host}:{port}", flush=True)
        server.serve_forever()

