"""
Module: packages/mago-kit-ui/tests/unit/test_favicon_hash.py

Repository documentation for the Open MAGO Kit codebase.
"""

import hashlib

from web.favicon_hash import favicon_hash, mmh3_32


class R:
    def __init__(self, content=b'', status=200):
        self.content = content
        self.text = ''
        self.status_code = status
        self.headers = {}

def test_mmh3_known():
    # known mmh3 32-bit signed for "foo" seed 0 is -156908512
    assert mmh3_32(b'foo', 0) == -156908512

def test_favicon_hash():
    content = b'\x89PNG\r\n\x1a\nfake'
    def fetch(url, timeout=10):
        return R(content=content, status=200)
    res = favicon_hash('https://ex.test', fetch=fetch)
    assert res['found'] is True
    assert res['hashes']['md5'] == hashlib.md5(content).hexdigest()
    assert res['hashes']['sha256'] == hashlib.sha256(content).hexdigest()
    assert isinstance(res['hashes']['mmh3_shodan'], int)

from core.store import StateStore
from web.favicon_hash import favicon_hash_many


def test_favicon_hash_many_checkpoint_resume(tmp_path):
    calls = []
    content = b'\x89PNG\r\n\x1a\nfake'

    def fetch(url, timeout=10):
        calls.append(url)
        return R(content=content, status=200)

    store = StateStore(db_path=tmp_path / "state.db")
    first = favicon_hash_many(["https://a.test", "https://b.test"], fetch=fetch, checkpoint_id="fh-1", store=store, async_mode=True, concurrency=2)
    assert first["count"] == 2
    assert first["resumed"] is False

    second = favicon_hash_many(["https://a.test", "https://b.test"], fetch=fetch, checkpoint_id="fh-1", store=store, async_mode=True, concurrency=2)
    assert second["count"] == 2
    assert second["resumed"] is True
    assert len(calls) == 2
