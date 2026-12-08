"""
Module: packages/mago-kit-ui/tests/unit/test_xxe_probe.py

Repository documentation for the Open MAGO Kit codebase.
"""

from web.xxe_probe import CANARY, probe_xxe


class R:
    def __init__(self, text, status=200):
        self.text = text
        self.status_code = status
        self.headers = {}
        self.content = text.encode()

def test_xxe_probe_reflection():
    def fetch(url, method="POST", data=None, headers=None, timeout=10):
        if data and "&xxe;" in data:
            return R(f"<root>{CANARY}</root>")
        return R("ok")
    res = probe_xxe('https://ex.test/api', fetch=fetch)
    assert res['count'] >= 1
    assert res['findings'][0]['severity'] == 'high'

