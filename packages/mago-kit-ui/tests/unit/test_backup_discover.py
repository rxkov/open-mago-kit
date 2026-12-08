"""
Module: packages/mago-kit-ui/tests/unit/test_backup_discover.py

Repository documentation for the Open MAGO Kit codebase.
"""

from web.backup_discover import discover_backups


class R:
    def __init__(self, text, status=200, headers=None):
        self.text = text
        self.status_code = status
        self.headers = headers or {}
        self.content = text.encode()

def test_backup_discover_finds_env():
    def fetch(url, timeout=10):
        if url.endswith('/.env'):
            return R('SECRET=1\n', 200, {'Content-Type': 'text/plain'})
        return R('not found', 404, {'Content-Type': 'text/html'})
    res = discover_backups('https://ex.test', fetch=fetch)
    assert res['count'] >= 1
    assert any(f['path'] == '/.env' and f['severity'] == 'high' for f in res['findings'])


def test_backup_discover_ignores_spa_soft_404():
    spa = '<!doctype html><html><body>app shell</body></html>'
    def fetch(url, timeout=10):
        # SPA catch-all: every path returns the same 200 HTML shell.
        return R(spa, 200, {'Content-Type': 'text/html; charset=utf-8'})
    res = discover_backups('https://ex.test', fetch=fetch)
    assert res['count'] == 0
