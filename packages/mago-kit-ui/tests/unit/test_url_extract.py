"""
Module: packages/mago-kit-ui/tests/unit/test_url_extract.py

Repository documentation for the Open MAGO Kit codebase.
"""

from web.url_extract import extract_urls


def test_extract_urls_from_js_and_html():
    text = '''
    <a href="/api/v1/users?id=1">u</a>
    fetch("https://example.com/graphql?query=1")
    const x = "/rest/data?page=2";
    '''
    res = extract_urls(text, base="https://target.test/app")
    assert res["count"] >= 3
    urls = " ".join(res["urls"])
    assert "https://example.com/graphql?query=1" in urls
    assert "https://target.test/api/v1/users?id=1" in urls
    assert any(p["name"] == "id" for p in res["params"])
