"""
Module: packages/mago-kit-ui/tests/unit/test_trace_probe.py

Repository documentation for the Open MAGO Kit codebase.
"""

from web.trace_probe import probe_trace


class R:
    def __init__(self, status=200, text=""):
        self.status_code = status
        self.text = text
        self.headers = {}
        self.content = text.encode()


def test_trace_probe_enabled():
    res = probe_trace("https://ex.test", fetch=lambda u, timeout=10: R(200, "TRACE / HTTP/1.1\nUser-Agent: mago-kit/0.1"))
    assert res["trace_enabled"] is True
    assert any("TRACE enabled" in f["title"] for f in res["findings"])


def test_trace_probe_disabled():
    res = probe_trace("https://ex.test", fetch=lambda u, timeout=10: R(405, "Method Not Allowed"))
    assert res["trace_enabled"] is False
    assert res["count"] == 0

