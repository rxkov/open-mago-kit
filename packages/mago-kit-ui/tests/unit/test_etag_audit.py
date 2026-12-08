"""
Module: packages/mago-kit-ui/tests/unit/test_etag_audit.py

Repository documentation for the Open MAGO Kit codebase.
"""

from web.etag_audit import audit_etag


class R:
    def __init__(self, headers=None):
        self.status_code = 200
        self.headers = headers or {}
        self.text = ""
        self.content = b""


def test_etag_inode_leak():
    res = audit_etag("https://ex.test", fetch=lambda u, timeout=10: R({"ETag": '"2c3-5a1b2c3d4e5f6"'}))
    assert any("inode" in f["title"].lower() for f in res["findings"])


def test_etag_weak():
    res = audit_etag("https://ex.test", fetch=lambda u, timeout=10: R({"ETag": 'W/"abc123"'}))
    assert any(f["title"] == "Weak ETag" for f in res["findings"])
