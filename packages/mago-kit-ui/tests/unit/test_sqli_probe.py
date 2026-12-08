"""
Module: packages/mago-kit-ui/tests/unit/test_sqli_probe.py

Repository documentation for the Open MAGO Kit codebase.
"""

from web.sqli_probe import probe_sqli


class R:
    def __init__(self, text="", status=200):
        self.text = text
        self.status_code = status
        self.content = text.encode()
        self.headers = {}


def test_sqli_probe_detects_error():
    def fetch(url, timeout=10, allow_redirects=True):
        if "%27" in url or "'" in url:
            return R("You have an error in your SQL syntax near ''1''", 200)
        return R("ok", 200)

    res = probe_sqli("https://ex.test/item?id=1", fetch=fetch)
    assert res["count"] >= 1
    assert res["findings"][0]["param"] == "id"
    assert res["findings"][0]["severity"] == "high"


def test_sqli_probe_no_false_positive():
    res = probe_sqli("https://ex.test/item?id=1", fetch=lambda url, timeout=10, allow_redirects=True: R("ok", 200))
    assert res["count"] == 0


def test_sqli_probe_boolean_diff():
    def fetch(url, timeout=10, allow_redirects=True):
        if "AND+1%3D2" in url or "AND 1=2" in url:
            return R("not found", 200)
        return R("item id=1 details " + ("x" * 120), 200)
    res = probe_sqli("https://ex.test/item?id=1", fetch=fetch)
    assert res["count"] >= 1
    assert any(f.get("type") == "boolean_diff" for f in res["findings"])

