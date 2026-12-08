"""
Module: packages/mago-kit-ui/tests/unit/test_url_normalize.py

Repository documentation for the Open MAGO Kit codebase.
"""

from web.url_normalize import normalize_url, process_urls


def test_normalize_url_basic():
    assert normalize_url("HTTPS://EXAMPLE.com:443/path?b=2&a=1#frag") == "https://example.com/path?a=1&b=2"
    assert normalize_url("http://example.com:80/") == "http://example.com/"


def test_process_urls_dedupe_and_filter():
    res = process_urls([
        "https://EXAMPLE.com/a?b=1&a=2",
        "https://example.com/a?a=2&b=1",
        "https://other.com/x",
    ], domain="example.com")
    assert res["count"] == 1
    assert res["duplicates_removed"] == 1
    assert res["filtered_out"] == 1
