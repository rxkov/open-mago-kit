"""
Module: packages/mago-kit-ui/tests/unit/test_cors_audit.py

Repository documentation for the Open MAGO Kit codebase.
"""

from __future__ import annotations

from web.cors_audit import audit_cors


class Resp:
    def __init__(self, headers=None, status_code=200):
        self.headers = headers or {}
        self.status_code = status_code
        self.text = ""


def test_cors_audit_detects_wildcard_credentials_risk():
    def fetch(url, headers=None, timeout=10):
        return Resp(headers={"access-control-allow-origin": "*", "access-control-allow-credentials": "true"})
    res = audit_cors("https://example.test", fetch=fetch)
    assert any(f["severity"] in ("high","critical") for f in res["findings"])

