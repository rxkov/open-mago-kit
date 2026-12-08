"""
Module: packages/mago-kit-ui/tests/unit/test_xss_probe.py

Repository documentation for the Open MAGO Kit codebase.
"""

from web.xss_probe import CANARY, probe_xss


class R:
    def __init__(self, text, status=200):
        self.text = text
        self.status_code = status
        self.content = text.encode()
        self.headers = {}

def test_xss_probe_detects_reflection():
    def fetch(url, timeout=10, allow_redirects=True):
        if CANARY in url or '%6d%61%67%6f' in url.lower():
            return R(f'<div>{CANARY}</div>')
        return R('<div>ok</div>')
    res = probe_xss('https://ex.test/?q=test', fetch=fetch)
    assert res['count'] >= 1
    assert res['findings'][0]['context'] in {'html','text','attribute','script'}



def test_xss_probe_escaped_markup_is_not_high():
    def fetch(url, timeout=10, allow_redirects=True):
        if CANARY in url or '%6d%61%67%6f' in url.lower():
            return R(f'<div>&lt;{CANARY}&gt;</div>')
        return R('<div>ok</div>')
    res = probe_xss('https://ex.test/?q=test', fetch=fetch)
    assert res['count'] >= 1
    assert all(f['severity'] != 'high' for f in res['findings'])
