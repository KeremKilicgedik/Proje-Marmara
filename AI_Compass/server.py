"""Serve AI Compass on localhost. Ratings are stored by the browser."""
import os
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

if __name__ == "__main__":
    directory = Path(__file__).resolve().parent
    port = int(os.environ.get("PORT", os.environ.get("AI_COMPASS_PORT", "8000")))
    handler = partial(SimpleHTTPRequestHandler, directory=str(directory))
    with ThreadingHTTPServer(("127.0.0.1", port), handler) as server:
        print(f"AI Compass: http://localhost:{port}", flush=True)
        server.serve_forever()
