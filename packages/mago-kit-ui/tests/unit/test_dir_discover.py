"""
Module: packages/mago-kit-ui/tests/unit/test_dir_discover.py

Repository documentation for the Open MAGO Kit codebase.
"""

from __future__ import annotations

from web.dir_discover import discover_paths


class Resp:
    def __init__(self, status_code=404, text="", headers=None):
        self.status_code = status_code
        self.text = text
        self.headers = headers or {}
        self.content = text.encode()


def test_discover_paths_reports_interesting_statuses():
    def fetch(url, timeout=5, allow_redirects=False):
        if url.endswith('/admin'):
            return Resp(403, 'forbidden')
        if url.endswith('/.env'):
            return Resp(200, 'SECRET=1')
        return Resp(404, 'not found')
    res = discover_paths('https://example.test', paths=['admin', '.env', 'nope'], fetch=fetch)
    codes = {r['path']: r['status'] for r in res['found']}
    assert codes['/admin'] == 403
    assert codes['/.env'] == 200
    assert '/nope' not in codes
