"""
Module: packages/mago-kit-ui/tests/unit/test_redirect_chain.py

Repository documentation for the Open MAGO Kit codebase.
"""

from web.redirect_chain import trace_redirects


class R:
    def __init__(self, url, status=200, location='', history=None):
        self.url = url
        self.status_code = status
        self.headers = {'Location': location} if location else {}
        self.text = ''
        self.content = b''
        self.history = history or []

def test_redirect_chain_cross_host():
    h1 = R('https://ex.test/start', 302, 'https://other.test/done')
    final = R('https://other.test/done', 200, history=[h1])
    def fetch(url, timeout=10):
        return final
    res = trace_redirects('https://ex.test/start', fetch=fetch)
    assert res['hops'] == 1
    assert res['final_url'] == 'https://other.test/done'
    assert any(f['title'] == 'Cross-host redirect' for f in res['findings'])
