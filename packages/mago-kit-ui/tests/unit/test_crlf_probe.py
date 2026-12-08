"""
Module: packages/mago-kit-ui/tests/unit/test_crlf_probe.py

Repository documentation for the Open MAGO Kit codebase.
"""

from web.crlf_probe import CANARY_HEADER, CANARY_VALUE, probe_crlf


class R:
    def __init__(self, text="", status=200, headers=None):
        self.text = text
        self.status_code = status
        self.headers = headers or {}
        self.content = text.encode()

def test_crlf_probe_header_reflected():
    def fetch(url, timeout=10):
        if CANARY_VALUE in url:
            return R("ok", 302, headers={CANARY_HEADER: CANARY_VALUE})
        return R("ok", 200)
    res = probe_crlf("https://ex.test/?next=/home", fetch=fetch)
    assert res["count"] >= 1
    assert res["findings"][0]["indicator"] == "header_reflected"
    assert res["findings"][0]["severity"] == "high"

