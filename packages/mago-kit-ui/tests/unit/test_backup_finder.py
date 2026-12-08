"""
Module: packages/mago-kit-ui/tests/unit/test_backup_finder.py

Repository documentation for the Open MAGO Kit codebase.
"""

from web.backup_discover import find_backups


class R:
    def __init__(self, status=200, content=b"data"):
        self.status_code = status
        self.content = content
        self.text = content.decode(errors="replace")
        self.headers = {}


def test_backup_finder_variants():
    def fetch(url, timeout=10):
        if url.endswith(".env.bak"):
            return R(200, b"SECRET=1")
        return R(404, b"")
    res = find_backups("https://ex.test", paths=[".env"], fetch=fetch)
    assert res["count"] == 1
    assert res["findings"][0]["path"] == "/.env.bak"
