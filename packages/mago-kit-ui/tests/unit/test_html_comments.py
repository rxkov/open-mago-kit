"""
Module: packages/mago-kit-ui/tests/unit/test_html_comments.py

Repository documentation for the Open MAGO Kit codebase.
"""

from web.html_comments import extract_comments


def test_extract_comments_basic():
    html = "<html><!-- TODO: remove debug --><body><!-- normal --></body></html>"
    res = extract_comments(html)
    assert res["count"] == 2
    assert res["interesting_count"] == 1
    assert any("TODO" in c["comment"] for c in res["comments"])


def test_extract_comments_dedupe():
    html = "<!-- same --><div><!-- same --></div><!-- other -->"
    res = extract_comments(html)
    assert res["count"] == 2
