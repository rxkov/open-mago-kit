"""
Module: packages/mago-kit-ui/tests/unit/test_cache_audit.py

Repository documentation for the Open MAGO Kit codebase.
"""

from web.cache_audit import audit_cache


class R:
    def __init__(self, headers=None, status=200):
        self.headers = headers or {}
        self.status_code = status
        self.text = ''
        self.content = b''

def test_cache_audit_flags_cookie_without_nostore():
    def fetch(url, timeout=10):
        return R(headers={'Set-Cookie': 'session=abc; HttpOnly', 'Cache-Control': 'max-age=0'})
    res = audit_cache('https://ex.test', fetch=fetch)
    titles = [f['title'] for f in res['findings']]
    assert 'Set-Cookie without no-store' in titles

from core.store import StateStore
from web.cache_audit import audit_cache_many


def test_cache_audit_many_checkpoint_resume(tmp_path):
    calls = []

    def fetch(url, timeout=10):
        calls.append(url)
        return R(headers={'Set-Cookie': 'session=abc; HttpOnly', 'Cache-Control': 'max-age=0'})

    store = StateStore(db_path=tmp_path / "state.db")
    first = audit_cache_many(["https://a.test", "https://b.test"], fetch=fetch, checkpoint_id="ca2-1", store=store, async_mode=True, concurrency=2)
    assert first["count"] == 2
    assert first["resumed"] is False

    second = audit_cache_many(["https://a.test", "https://b.test"], fetch=fetch, checkpoint_id="ca2-1", store=store, async_mode=True, concurrency=2)
    assert second["count"] == 2
    assert second["resumed"] is True
    assert len(calls) == 2
