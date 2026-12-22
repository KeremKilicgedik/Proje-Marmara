"""Optional LibreTranslate client; configured on the server, never in browser JS.

The caller must validate access to the saved review before every request,
including cache hits. No default remote provider or persistent translation
storage is enabled by this module.
"""
import ipaddress
import http.client
import json
import re
import threading
import time
import urllib.error
import urllib.request
from collections import OrderedDict
from urllib.parse import urlsplit

from comment_moderation import comment_blocked


class TranslationError(Exception):
    def __init__(self, status, code):
        super().__init__(code)
        self.status = status
        self.code = code


class NoRedirects(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, request, response, code, message, headers, new_url):
        return None


def translation_endpoint(value):
    """Validate the administrator's fixed endpoint without resolving it."""
    value = value.strip()
    if not value:
        return ""
    try:
        if len(value) > 2048 or any(ord(character) < 33 for character in value):
            raise ValueError()
        endpoint = urlsplit(value)
        if endpoint.scheme not in ("http", "https") or not endpoint.hostname:
            raise ValueError()
        if endpoint.username or endpoint.password or endpoint.query or endpoint.fragment:
            raise ValueError()
        if endpoint.port is not None and not 1 <= endpoint.port <= 65535:
            raise ValueError()
        if endpoint.scheme == "http":
            try:
                loopback = ipaddress.ip_address(endpoint.hostname).is_loopback
            except ValueError:
                loopback = endpoint.hostname.lower() == "localhost"
            if not loopback:
                raise ValueError()
    except (TypeError, ValueError):
        # Do not include a configured URL or key in errors or browser output.
        raise ValueError("AI_COMPASS_TRANSLATE_URL must use HTTPS, or HTTP on loopback, without credentials/query/fragment") from None
    return value


class TranslationService:
    RESPONSE_MAX = 32768
    TEXT_MAX = 4000

    def __init__(self, endpoint="", api_key="", timeout=8, cache_size=256, cache_ttl=900):
        self.endpoint = translation_endpoint(endpoint)
        self.api_key = api_key
        self.timeout = timeout
        self.cache_size = cache_size
        self.cache_ttl = cache_ttl
        self.cache = OrderedDict()
        self.lock = threading.Lock()
        self.inflight = threading.BoundedSemaphore(4)
        # Never forward a provider credential across an HTTP redirect or
        # automatically route the configured local provider through a proxy.
        self.opener = urllib.request.build_opener(urllib.request.ProxyHandler({}), NoRedirects())

    @property
    def available(self):
        return bool(self.endpoint)

    def _get_cached(self, key):
        now = time.monotonic()
        with self.lock:
            entry = self.cache.get(key)
            if entry and entry[0] > now:
                self.cache.move_to_end(key)
                return dict(entry[1], cached=True)
            if entry:
                del self.cache[key]
        return None

    def _put_cached(self, key, result):
        with self.lock:
            self.cache[key] = (time.monotonic() + self.cache_ttl, dict(result))
            self.cache.move_to_end(key)
            while len(self.cache) > self.cache_size:
                self.cache.popitem(last=False)

    def translate(self, text, target):
        if not self.available:
            raise TranslationError(503, "translation_unavailable")
        key = (text, target)
        cached = self._get_cached(key)
        if cached:
            return cached
        if not self.inflight.acquire(blocking=False):
            raise TranslationError(503, "translation_busy")
        try:
            payload = {"q": text, "source": "auto", "target": target, "format": "text"}
            if self.api_key:
                payload["api_key"] = self.api_key
            request = urllib.request.Request(self.endpoint, data=json.dumps(payload, ensure_ascii=False).encode("utf-8"),
                headers={"Content-Type": "application/json", "Accept": "application/json"}, method="POST")
            try:
                with self.opener.open(request, timeout=self.timeout) as response:
                    if response.status != 200 or response.headers.get_content_type() != "application/json":
                        raise TranslationError(502, "translation_invalid_response")
                    lengths = response.headers.get_all("Content-Length", [])
                    expected_size = None
                    if lengths:
                        if len(lengths) != 1 or not lengths[0].isdigit():
                            raise TranslationError(502, "translation_invalid_response")
                        expected_size = int(lengths[0])
                        if expected_size > self.RESPONSE_MAX:
                            raise TranslationError(502, "translation_invalid_response")
                    raw = response.read(self.RESPONSE_MAX + 1)
                    if len(raw) > self.RESPONSE_MAX or (expected_size is not None and len(raw) != expected_size):
                        raise TranslationError(502, "translation_invalid_response")
                data = json.loads(raw.decode("utf-8"))
            except (urllib.error.URLError, OSError, TimeoutError, http.client.HTTPException):
                raise TranslationError(503, "translation_unavailable") from None
            except (ValueError, UnicodeError, RecursionError):
                raise TranslationError(502, "translation_invalid_response") from None
            translated = data.get("translatedText") if isinstance(data, dict) else None
            if not isinstance(translated, str) or not translated.strip() or len(translated) > self.TEXT_MAX:
                raise TranslationError(502, "translation_invalid_response")
            try:
                translated.encode("utf-8")
            except UnicodeError:
                raise TranslationError(502, "translation_invalid_response") from None
            if comment_blocked(translated):
                raise TranslationError(422, "comment_blocked")
            detected = data.get("detectedLanguage")
            source = detected.get("language", "") if isinstance(detected, dict) else ""
            if not isinstance(source, str) or not re.fullmatch(r"[a-zA-Z]{2,3}(?:-[a-zA-Z0-9]{2,8})*", source):
                source = ""
            result = {"translatedText": translated, "targetLanguage": target,
                      "sourceLanguage": source, "provider": "LibreTranslate", "cached": False}
            self._put_cached(key, result)
            return result
        finally:
            self.inflight.release()
