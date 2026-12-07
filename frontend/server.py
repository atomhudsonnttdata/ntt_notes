"""Serves the frontend and forwards /solr/* requests to Solr (avoids browser CORS errors).

Run:  python server.py   then open http://localhost:8000
"""
import http.server
import json
import os
import urllib.error
import urllib.request

SOLR = "http://localhost:8983"
PORT = 8000
ROOT = os.path.dirname(os.path.abspath(__file__))


class Handler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=ROOT, **kwargs)

    def _proxy(self):
        length = int(self.headers.get("Content-Length") or 0)
        body = self.rfile.read(length) if length else None
        req = urllib.request.Request(SOLR + self.path, data=body, method=self.command)
        if self.headers.get("Content-Type"):
            req.add_header("Content-Type", self.headers["Content-Type"])
        try:
            with urllib.request.urlopen(req, timeout=60) as resp:
                status, data = resp.status, resp.read()
                ctype = resp.headers.get("Content-Type", "application/json")
        except urllib.error.HTTPError as e:
            status, data = e.code, e.read()
            ctype = e.headers.get("Content-Type", "application/json")
        except urllib.error.URLError as e:
            status, ctype = 502, "application/json"
            data = json.dumps({"error": {"msg": f"Cannot reach Solr at {SOLR}: {e.reason}"}}).encode()

        self.send_response(status)
        self.send_header("Content-Type", ctype)
        self.send_header("Content-Length", str(len(data)))
        self.end_headers()
        self.wfile.write(data)

    def do_GET(self):
        if self.path.startswith("/solr/"):
            return self._proxy()
        return super().do_GET()

    def do_POST(self):
        self._proxy()

    def do_PUT(self):
        self._proxy()

    def do_DELETE(self):
        self._proxy()


if __name__ == "__main__":
    print(f"Open http://localhost:{PORT}  (proxying /solr/* to {SOLR})")
    http.server.ThreadingHTTPServer(("", PORT), Handler).serve_forever()
