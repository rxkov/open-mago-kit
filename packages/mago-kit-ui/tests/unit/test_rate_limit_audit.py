"""
Module: packages/mago-kit-ui/tests/unit/test_rate_limit_audit.py

Repository documentation for the Open MAGO Kit codebase.
"""

from web.rate_limit_audit import audit_rate_limit


class R:
    def __init__(self, status=200, headers=None):
        self.status_code = status
        self.headers = headers or {}
        self.text = ''
        self.content = b''

def test_rate_limit_headers_detected():
    calls = []
    def fetch(url, timeout=10):
        calls.append(1)
        return R(200, {'X-RateLimit-Limit': '100', 'X-RateLimit-Remaining': '99'})
    res = audit_rate_limit('https://ex.test/api', fetch=fetch, count=3)
    assert len(calls) == 3
    assert any('Rate limit headers present' in f['title'] for f in res['findings'])

