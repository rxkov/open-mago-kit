"""
Module: packages/mago-kit-ui/tests/unit/test_auth_audit.py

Repository documentation for the Open MAGO Kit codebase.
"""

from web.auth_audit import audit_auth


class R:
    def __init__(self, status=200, headers=None):
        self.status_code = status
        self.headers = headers or {}
        self.text = ""
        self.content = b""


def test_auth_audit_basic_http():
    res = audit_auth("http://ex.test/admin", fetch=lambda u, timeout=10: R(401, {"WWW-Authenticate": 'Basic realm="Admin"'}))
    titles = [f["title"] for f in res["findings"]]
    assert "Basic auth over HTTP" in titles
    assert res["scheme"] == "basic"


def test_auth_audit_basic_https():
    res = audit_auth("https://ex.test/admin", fetch=lambda u, timeout=10: R(401, {"WWW-Authenticate": 'Basic realm="Admin"'}))
    titles = [f["title"] for f in res["findings"]]
    assert "Basic auth over HTTP" not in titles
    assert "Basic authentication enabled" in titles
