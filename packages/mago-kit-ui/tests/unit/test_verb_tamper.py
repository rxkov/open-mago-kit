"""
Module: packages/mago-kit-ui/tests/unit/test_verb_tamper.py

Repository documentation for the Open MAGO Kit codebase.
"""

from web.verb_tamper import probe_verb_tamper


class R:
    def __init__(self, status, text='x'):
        self.status_code = status
        self.text = text
        self.headers = {}
        self.content = text.encode()

def test_verb_tamper_detects_bypass():
    def fetch(url, method='GET', timeout=10):
        if method == 'GET':
            return R(403)
        if method == 'HEAD':
            return R(200, '')
        return R(403)
    res = probe_verb_tamper('https://ex.test/admin', fetch=fetch)
    assert res['count'] >= 1
    assert res['findings'][0]['method'] == 'HEAD'

