"""
Module: packages/mago-kit-ui/tests/unit/test_admin_discover.py

Repository documentation for the Open MAGO Kit codebase.
"""

from web.admin_discover import discover_admin


class R:
    def __init__(self, status=200, location=''):
        self.status_code = status
        self.headers = {'Location': location} if location else {}
        self.text = ''
        self.content = b''

def test_admin_discover():
    def fetch(url, timeout=10):
        if url.endswith('/admin'):
            return R(401)
        if url.endswith('/login'):
            return R(200)
        return R(404)
    res = discover_admin('https://ex.test', fetch=fetch)
    paths = [f['path'] for f in res['findings']]
    assert '/admin' in paths
    assert '/login' in paths
