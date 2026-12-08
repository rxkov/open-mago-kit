"""
Module: packages/mago-kit-ui/tests/unit/test_header_audit.py

Repository documentation for the Open MAGO Kit codebase.
"""

from __future__ import annotations

from web.security_headers import audit_headers


class Resp:
    def __init__(self, headers=None, status_code=200, url="https://example.test"):
        self.headers = headers or {}
        self.status_code = status_code
        self.url = url
        self.text = ""


def test_header_audit_flags_missing():
    def fetch(url, timeout=10, allow_redirects=True):
        return Resp(headers={"Server": "nginx", "X-Frame-Options": "DENY"}, status_code=200)
    res = audit_headers("https://example.test", fetch=fetch)
    names = {f["header"] for f in res["missing"]}
    assert "content-security-policy" in names
    assert "strict-transport-security" in names
    assert res["score"] < 100
