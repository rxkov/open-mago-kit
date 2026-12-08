"""
Module: packages/mago-kit-ui/tests/unit/test_email_header_parse.py

Repository documentation for the Open MAGO Kit codebase.
"""

from forensics.email_header_parse import parse_email_headers


def test_parse_email_headers():
    raw = """From: Alice <alice@example.com>\r\nTo: bob@example.org\r\nSubject: Test\r\nReceived: from a.example.com\r\nReceived: from b.example.com\r\nAuthentication-Results: mx.example.org; spf=pass\r\n\r\nbody"""
    res = parse_email_headers(raw)
    assert 'alice@example.com' in res['from']
    assert res['subject'] == 'Test'
    assert res['received_count'] == 2
    assert 'spf=pass' in res['authentication_results'][0]
