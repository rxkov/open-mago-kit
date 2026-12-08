"""
Module: packages/mago-kit-ui/tests/unit/test_commoncrawl_urls.py

Repository documentation for the Open MAGO Kit codebase.
"""

from recon.commoncrawl_urls import harvest_commoncrawl


class R:
    def __init__(self, status=200, text=""):
        self.status_code = status
        self.text = text


def test_commoncrawl_harvest_with_index():
    def fetch(url, params=None, timeout=20):
        if "collinfo" in url:
            return R(200, '[{"cdx-api":"https://index.example/CC-MAIN-test"}]')
        return R(200, "https://ex.test/a\nhttps://ex.test/b\nhttps://ex.test/a\n")
    res = harvest_commoncrawl("ex.test", fetch=fetch)
    assert res["count"] == 2
    assert "https://ex.test/a" in res["urls"]


def test_commoncrawl_no_index():
    res = harvest_commoncrawl("ex.test", fetch=lambda url, params=None, timeout=20: R(500, "err"))
    assert res["count"] == 0
    assert "error" in res
