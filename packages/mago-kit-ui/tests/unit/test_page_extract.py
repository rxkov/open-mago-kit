"""
Module: packages/mago-kit-ui/tests/unit/test_page_extract.py

Repository documentation for the Open MAGO Kit codebase.
"""

from typing import ClassVar

from web.page_extract import extract_page


class R:
    status_code = 200
    text = '''<html><head><meta name="author" content="Alice">
    <script src="/app.js"></script></head>
    <body><!-- secret --><a href="/admin">Admin</a>
    <form action="/login" method="post"><input name="user" type="text"></form>
    contact: admin@example.com</body></html>'''
    headers: ClassVar[dict[str, str]] = {}
    content = text.encode()


def test_page_extract():
    res = extract_page("https://ex.test", fetch=lambda url, timeout=10: R())
    assert "admin@example.com" in res["emails"]
    assert any(f["action"] == "/login" for f in res["forms"])
    assert any(m.get("name") == "author" for m in res["meta"])
    assert any("/app.js" in s["src"] for s in res["scripts"])
