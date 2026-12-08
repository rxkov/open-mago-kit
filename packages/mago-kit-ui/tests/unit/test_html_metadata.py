"""
Module: packages/mago-kit-ui/tests/unit/test_html_metadata.py

Repository documentation for the Open MAGO Kit codebase.
"""

from __future__ import annotations

from web.html_metadata import parse_html_metadata


def test_parse_html_metadata_extracts_common_fields():
    html = '''<html><head>
    <title>Example</title>
    <meta name="description" content="desc">
    <link rel="stylesheet" href="/a.css">
    <script src="/app.js"></script>
    </head><body><h1>Hello</h1><form action="/login" method="post"></form></body></html>'''
    res = parse_html_metadata(html)
    assert res['title'] == 'Example'
    assert res['meta'][0]['name'] == 'description'
    assert res['links'][0]['href'] == '/a.css'
    assert res['external_scripts'] == ['/app.js']
    assert res['headings'][0]['text'] == 'Hello'
    assert res['forms'][0]['action'] == '/login'
