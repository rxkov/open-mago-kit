"""
Module: packages/mago-kit-ui/tests/unit/test_wayback_urls.py

Repository documentation for the Open MAGO Kit codebase.
"""

from recon.wayback_urls import harvest_wayback


class R:
    def __init__(self, text, status=200):
        self.text = text
        self.status_code = status

def test_harvest_wayback_parses_lines():
    def fetch(url, params=None, timeout=20):
        return R('https://example.com/a\nhttps://example.com/b\nnot-a-url\nhttps://example.com/a\n')
    res = harvest_wayback('example.com', fetch=fetch)
    assert res['count'] == 2
    assert 'https://example.com/a' in res['urls']
