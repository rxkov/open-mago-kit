"""
Module: packages/mago-kit-ui/tests/unit/test_host_header_audit.py

Repository documentation for the Open MAGO Kit codebase.
"""

from web.host_header_audit import CANARY, audit_host_header


class R:
    def __init__(self, status=200, text="", headers=None):
        self.status_code = status
        self.text = text
        self.headers = headers or {}
        self.content = text.encode()


def test_host_header_reflection_location():
    def fetch(url, headers=None, timeout=10):
        if headers and headers.get("X-Forwarded-Host") == CANARY:
            return R(302, "", {"Location": f"https://{CANARY}/login"})
        return R(200, "ok")

    res = audit_host_header("https://ex.test", fetch=fetch)
    assert res["count"] >= 1
    assert any(f["header"] == "X-Forwarded-Host" for f in res["findings"])


def test_host_header_no_reflection():
    res = audit_host_header("https://ex.test", fetch=lambda url, headers=None, timeout=10: R(200, "ok"))
    assert res["count"] == 0

