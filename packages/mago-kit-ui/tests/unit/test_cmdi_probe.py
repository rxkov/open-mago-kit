"""
Module: packages/mago-kit-ui/tests/unit/test_cmdi_probe.py

Repository documentation for the Open MAGO Kit codebase.
"""

from web.cmdi_probe import OUTPUT, probe_cmdi


class R:
    def __init__(self, text, status=200):
        self.text = text
        self.status_code = status
        self.content = text.encode()
        self.headers = {}

def test_cmdi_probe_detects_arithmetic_output():
    def fetch(url, timeout=10, allow_redirects=True):
        if 'echo' in url:
            return R(f'output {OUTPUT}')
        return R('ok')
    res = probe_cmdi('https://ex.test/?cmd=1', fetch=fetch)
    assert res['count'] >= 1
    assert res['findings'][0]['param'] == 'cmd'


def test_cmdi_probe_ignores_payload_reflection():
    # A page echoing the request (so `7373*3737` appears) never executes it,
    # therefore the computed output must not appear and no finding is raised.
    def fetch(url, timeout=10, allow_redirects=True):
        return R(f'you asked for {url}')
    res = probe_cmdi('https://ex.test/?cmd=1', fetch=fetch)
    assert res['count'] == 0
