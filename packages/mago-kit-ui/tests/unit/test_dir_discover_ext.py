"""
Module: packages/mago-kit-ui/tests/unit/test_dir_discover_ext.py

Repository documentation for the Open MAGO Kit codebase.
"""

from web.dir_discover import discover_paths


class R:
    def __init__(self, status_code=404):
        self.status_code = status_code
        self.content = b""
        self.headers = {}
        self.text = ""

def test_discover_paths_extensions():
    def fetch(url, timeout=8, allow_redirects=False):
        if url.endswith('/admin.php'):
            return R(200)
        return R(404)
    res = discover_paths('https://ex.test', paths=['admin'], fetch=fetch, extensions=['.php', '.html'])
    assert any(r['path'] == '/admin.php' for r in res['found'])
