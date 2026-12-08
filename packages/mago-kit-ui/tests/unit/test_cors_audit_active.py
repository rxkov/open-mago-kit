"""
Module: packages/mago-kit-ui/tests/unit/test_cors_audit_active.py

Repository documentation for the Open MAGO Kit codebase.
"""

from web.cors_audit import audit_cors


class Resp:
    def __init__(self, headers=None):
        self.headers = headers or {}
        self.status_code = 200
        self.text = ""

def test_cors_active_null_origin():
    def fetch(url, headers=None, timeout=10):
        origin = (headers or {}).get("Origin")
        if origin == "null":
            return Resp({"access-control-allow-origin": "null", "access-control-allow-credentials": "true"})
        return Resp({"access-control-allow-origin": "https://example.test"})
    res = audit_cors("https://example.test", fetch=fetch, active=True)
    assert any(f["code"] == "cors.null_origin" for f in res["findings"])
