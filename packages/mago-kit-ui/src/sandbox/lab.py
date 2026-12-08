#!/usr/bin/env python3
"""Local-only teaching sandbox. NOT connected to Grab. NOT a target.

Runs on 127.0.0.1 only. Intentionally shows SAFE illustrations of bug classes
for study. It is NOT an exploit, does NOT implement RCE/C2, does NOT touch any
network target, writes nothing to disk, and contains no payloads.

Endpoints (localhost):
  /xss?q=...                 reflected XSS illustration (no output escaping)
  /idor/user/<id>            IDOR illustration (no auth check; in-memory data)
  /bola/order/<id>?user=...  BOLA illustration (no ownership check; in-memory)
  /safe/xss?q=...            same as /xss but WITH output escaping (contrast)
  /safe/idor/user/<id>       same as /idor but WITH auth check (contrast)
  /headers                   shows what security headers are missing vs present
"""
import html
from http.server import BaseHTTPRequestHandler, HTTPServer
from urllib.parse import parse_qs, urlparse

# in-memory fake data (not real PII; nothing from any real system)
USERS = {
    "1": {"id": "1", "name": "alice", "email": "alice@example.test", "role": "user"},
    "2": {"id": "2", "name": "bob", "email": "bob@example.test", "role": "user"},
    "3": {"id": "3", "name": "admin", "email": "admin@example.test", "role": "admin"},
}
ORDERS = {
    "100": {"id": "100", "owner": "1", "item": "ride", "amount": "5.00"},
    "101": {"id": "101", "owner": "2", "item": "food", "amount": "12.50"},
}

SEC_HEADERS = {
    "Content-Security-Policy": "default-src 'self'",
    "X-Content-Type-Options": "nosniff",
    "X-Frame-Options": "DENY",
    "Referrer-Policy": "no-referrer",
    "Strict-Transport-Security": "max-age=31536000",
}

class H(BaseHTTPRequestHandler):
    def _send(self, body, ctype="text/html", secure=False):
        self.send_response(200)
        self.send_header("Content-Type", ctype)
        if secure:
            for k, v in SEC_HEADERS.items():
                self.send_header(k, v)
        self.end_headers()
        self.wfile.write(body.encode())

    def log_message(self, *a):  # quiet
        pass

    def do_GET(self):
        u = urlparse(self.path)
        q = parse_qs(u.query)
        path = u.path

        # --- reflected XSS illustration (UNSAFE: no escaping) ---
        if path == "/xss":
            inp = q.get("q", [""])[0]
            return self._send(f"<html><body><h1>Search</h1><p>You searched: {inp}</p></body></html>")

        # --- reflected XSS SAFE contrast (output escaped + CSP) ---
        if path == "/safe/xss":
            inp = html.escape(q.get("q", [""])[0])
            return self._send(f"<html><body><h1>Search</h1><p>You searched: {inp}</p></body></html>", secure=True)

        # --- IDOR illustration (UNSAFE: no auth check) ---
        if path.startswith("/idor/user/"):
            uid = path.rsplit("/", 1)[-1]
            data = USERS.get(uid, {})
            return self._send(repr(data), ctype="text/plain")

        # --- IDOR SAFE contrast (auth check: only own record) ---
        if path.startswith("/safe/idor/user/"):
            uid = path.rsplit("/", 1)[-1]
            current = q.get("as", [""])[0]           # pretend authenticated user id
            if current != uid and USERS.get(current, {}).get("role") != "admin":
                return self._send("forbidden", ctype="text/plain")
            return self._send(repr(USERS.get(uid, {})), ctype="text/plain")

        # --- BOLA illustration (UNSAFE: no ownership check) ---
        if path.startswith("/bola/order/"):
            oid = path.rsplit("/", 1)[-1]
            data = ORDERS.get(oid, {})
            return self._send(repr(data), ctype="text/plain")

        # --- header hygiene view ---
        if path == "/headers":
            return self._send("UNSAFE variant sends NO security headers", secure=False)

        if path == "/safe/headers":
            return self._send("SAFE variant sends CSP/nosniff/frame/deny/HSTS", secure=True)

        return self._send("<html><body><h1>sandbox</h1><p>local teaching app</p></body></html>")

if __name__ == "__main__":  # pragma: no cover
    print("teaching sandbox on http://127.0.0.1:8077 (localhost only)")  # pragma: no cover
    HTTPServer(("127.0.0.1", 8077), H).serve_forever()  # pragma: no cover
