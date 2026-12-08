"""
Module: packages/mago-kit-ui/tests/unit/test_ssrf_probe.py

Repository documentation for the Open MAGO Kit codebase.
"""

from web.ssrf_probe import probe_ssrf


class R:
    def __init__(self, text, status=200):
        self.text = text
        self.status_code = status
        self.headers = {}
        self.content = text.encode()

def test_ssrf_probe_ignores_canary_echo_without_fetch_evidence():
    def fetch(url, timeout=10):
        return R('see https://example.invalid/redirect-check', 301)
    res = probe_ssrf('https://ex.test/?url=http://safe', fetch=fetch)
    assert res['count'] == 0


def test_ssrf_probe_detects_indicator():
    def fetch(url, timeout=10):
        if '127.0.0.1' in url or 'example.invalid' in url:
            return R('failed to connect to upstream', 502)
        return R('ok', 200)
    res = probe_ssrf('https://ex.test/?url=http://safe', fetch=fetch)
    assert res['count'] >= 1
    assert 'connection_error_leak' in res['findings'][0]['indicators'] or 'status_delta' in res['findings'][0]['indicators']

