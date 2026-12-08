"""
Module: packages/mago-kit-ui/tests/unit/test_open_redirect_probe.py

Repository documentation for the Open MAGO Kit codebase.
"""

from web.open_redirect_probe import probe_open_redirect


class R:
    def __init__(self, status, location=''):
        self.status_code = status
        self.headers = {'Location': location} if location else {}
        self.text = ''
        self.content = b''

def test_open_redirect_probe():
    def fetch(url, timeout=10, allow_redirects=False):
        if 'example.invalid' in url:
            return R(302, 'https://example.invalid/mago-redirect')
        return R(200)
    res = probe_open_redirect('https://ex.test/?next=/home', fetch=fetch)
    assert res['count'] >= 1



def test_open_redirect_probe_ignores_canary_in_query_of_same_host_redirect():
    def fetch(url, timeout=10, allow_redirects=False):
        return R(301, 'https://www.ex.test/?next=https%3A%2F%2Fexample.invalid%2Fmago-redirect')
    res = probe_open_redirect('https://ex.test/?next=/home', fetch=fetch)
    assert res['count'] == 0
