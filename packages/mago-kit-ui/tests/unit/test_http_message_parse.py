"""
Module: packages/mago-kit-ui/tests/unit/test_http_message_parse.py

Repository documentation for the Open MAGO Kit codebase.
"""

from __future__ import annotations

from web.http_message_parse import parse_http_message


def test_parse_http_request_message():
    raw = (
        "POST /login?next=/admin HTTP/1.1\r\n"
        "Host: example.com\r\n"
        "Content-Type: application/x-www-form-urlencoded\r\n"
        "Cookie: sid=abc; csrf=token\r\n"
        "Content-Length: 11\r\n"
        "\r\n"
        "user=admin"
    )
    res = parse_http_message(raw)
    assert res['type'] == 'request'
    assert res['method'] == 'POST'
    assert res['path'] == '/login?next=/admin'
    assert res['host'] == 'example.com'
    assert res['headers']['content-type'] == 'application/x-www-form-urlencoded'
    assert res['cookies'] == ['sid=abc', 'csrf=token']
    assert res['body'] == 'user=admin'
    assert res['content_length_header'] == 11


def test_parse_http_response_message():
    raw = (
        "HTTP/1.1 302 Found\r\n"
        "Location: https://example.com/admin\r\n"
        "Set-Cookie: sid=abc; Path=/; HttpOnly\r\n"
        "Content-Length: 0\r\n"
        "\r\n"
    )
    res = parse_http_message(raw)
    assert res['type'] == 'response'
    assert res['status'] == 302
    assert res['reason'] == 'Found'
    assert res['headers']['location'] == 'https://example.com/admin'
    assert res['set_cookies'][0].startswith('sid=abc')
