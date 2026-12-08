"""
Module: packages/mago-kit-ui/tests/unit/test_backup_discover_checkpoint.py

Repository documentation for the Open MAGO Kit codebase.
"""

from __future__ import annotations

from core.store import StateStore
from web.backup_discover import discover_backups


class _Resp:
    def __init__(self, status_code=404, text='', content=b'', headers=None):
        self.status_code = status_code
        self.text = text
        self.content = content or text.encode()
        self.headers = headers or {'Content-Type': 'text/plain'}


def test_backup_discover_checkpoint_resume(tmp_path):
    calls = []

    def fake_fetch(url, timeout=10):
        calls.append(url)
        if url.endswith('/.env'):
            return _Resp(200, 'SECRET=x', b'SECRET=x', {'Content-Type': 'text/plain'})
        return _Resp(404, 'not found', b'not found', {'Content-Type': 'text/html'})

    store = StateStore(db_path=tmp_path / 'state.db')
    first = discover_backups('https://example.com', fetch=fake_fetch, limit=3, checkpoint_id='bk-1', store=store, async_mode=True, concurrency=2)
    assert first['count'] == 1
    assert first['resumed'] is False
    assert len(calls) == 3

    second = discover_backups('https://example.com', fetch=fake_fetch, limit=3, checkpoint_id='bk-1', store=store, async_mode=True, concurrency=2)
    assert second['count'] == 1
    assert second['resumed'] is True
    assert len(calls) == 3

