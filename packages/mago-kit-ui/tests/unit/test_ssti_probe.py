"""
Module: packages/mago-kit-ui/tests/unit/test_ssti_probe.py

Repository documentation for the Open MAGO Kit codebase.
"""

from web.ssti_probe import CANARY_RESULT, probe_ssti


class R:
    def __init__(self, text, status=200):
        self.text = text
        self.status_code = status
        self.headers = {}
        self.content = text.encode()

def test_ssti_probe_detects_evaluated_canary():
    def fetch(url, timeout=10, allow_redirects=True):
        if '7373%2A3737' in url or '7373*3737' in url:
            return R(f'Result: {CANARY_RESULT}')
        return R('Result: ok')
    res = probe_ssti('https://ex.test/?q=test', fetch=fetch)
    assert res['vulnerable'] is True
    assert any(f['param'] == 'q' for f in res['findings'])


def test_ssti_probe_ignores_unrelated_number_in_page():
    # Pages are full of small numbers; only the unique arithmetic canary counts.
    def fetch(url, timeout=10, allow_redirects=True):
        return R('Page 49 of 49 results')
    res = probe_ssti('https://ex.test/?q=test', fetch=fetch)
    assert res['vulnerable'] is False
