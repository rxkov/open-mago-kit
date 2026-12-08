"""
Module: packages/mago-kit-ui/tests/unit/test_dir_listing.py

Repository documentation for the Open MAGO Kit codebase.
"""

from web.dir_listing import check_dir_listing


class R:
    def __init__(self, text, status=200):
        self.text = text
        self.status_code = status
        self.headers = {}
        self.content = text.encode()

def test_dir_listing_found():
    def fetch(url, timeout=10):
        return R('<html><title>Index of /files</title></html>', 200)
    res = check_dir_listing('https://ex.test/files/', fetch=fetch)
    assert res['found'] is True
    assert 'index of /' in ' '.join(res['matched_signs']) or any('index of' in s for s in res['matched_signs'])
