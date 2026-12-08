"""
Module: packages/mago-kit-ui/tests/unit/test_http_headers_parse.py

Repository documentation for the Open MAGO Kit codebase.
"""

from __future__ import annotations

from web.http_headers_parse import parse_http_headers


def test_parse_http_headers_extracts_fields():
    raw = """HTTP/1.1 200 OK
Server: nginx
Content-Type: text/html; charset=utf-8
Set-Cookie: a=1; Path=/
X-Frame-Options: DENY
"""
    res = parse_http_headers(raw)
    assert res['start_line'] == 'HTTP/1.1 200 OK'
    assert res['headers']['server'] == 'nginx'
    assert res['content_type'] == 'text/html; charset=utf-8'
    assert res['set_cookies'] == ['a=1; Path=/']
    assert 'content-security-policy' in res['missing_security_headers']
    assert 'x-frame-options' not in res['missing_security_headers']
