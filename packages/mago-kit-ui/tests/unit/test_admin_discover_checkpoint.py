"""
Module: packages/mago-kit-ui/tests/unit/test_admin_discover_checkpoint.py

Repository documentation for the Open MAGO Kit codebase.
"""

from __future__ import annotations

from core.store import StateStore
from web.admin_discover import discover_admin


class _Resp:
    def __init__(self, status_code=404, headers=None):
        self.status_code = status_code
        self.headers = headers or {}
        self.content = b''
        self.text = ''


def test_admin_discover_checkpoint_resume(tmp_path):
    calls: list[str] = []

    def fake_fetch(url, timeout=10):
        calls.append(url)
        return _Resp(200) if url.endswith('/admin') else _Resp(404)

    store = StateStore(db_path=tmp_path / 'state.db')
    first = discover_admin('https://example.com', fetch=fake_fetch, limit=3, checkpoint_id='ad-1', store=store, async_mode=True)
    assert first['count'] == 1
    assert first['resumed'] is False
    assert len(calls) == 3

    second = discover_admin('https://example.com', fetch=fake_fetch, limit=3, checkpoint_id='ad-1', store=store, async_mode=True)
    assert second['count'] == 1
    assert second['resumed'] is True
    assert len(calls) == 3

