"""
Module: packages/mago-kit-ui/tests/unit/test_lfi_probe.py

Repository documentation for the Open MAGO Kit codebase.
"""

from web.lfi_probe import probe_lfi


class R:
    def __init__(self, text):
        self.text = text
        self.status_code = 200
        self.headers = {}
        self.content = text.encode()

def test_lfi_probe_detects_marker():
    def fetch(url, timeout=10):
        if 'etc%2Fpasswd' in url or 'etc/passwd' in url:
            return R('root:x:0:0:root:/root:/bin/bash')
        return R('ok')
    res = probe_lfi('https://ex.test/?file=x', fetch=fetch)
    assert res['count'] >= 1
    assert res['findings'][0]['severity'] == 'high'

