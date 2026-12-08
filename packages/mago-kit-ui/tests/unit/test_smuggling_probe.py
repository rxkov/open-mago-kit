"""
Module: packages/mago-kit-ui/tests/unit/test_smuggling_probe.py

Repository documentation for the Open MAGO Kit codebase.
"""

from web.smuggling_probe import probe_smuggling


class R:
    def __init__(self, text='', status=200):
        self.text = text
        self.status_code = status
        self.headers = {}
        self.content = text.encode()

def test_smuggling_probe_flags_ambiguous_acceptance():
    def fetch(url, method='GET', headers=None, data=None, timeout=10):
        if method == 'POST' and headers and 'Transfer-Encoding' in headers and 'Content-Length' in headers:
            return R('ok', 200)
        return R('ok', 200)
    res = probe_smuggling('https://ex.test', fetch=fetch)
    assert res['count'] >= 1

