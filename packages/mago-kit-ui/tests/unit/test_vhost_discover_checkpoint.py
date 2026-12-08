"""
Module: packages/mago-kit-ui/tests/unit/test_vhost_discover_checkpoint.py

Repository documentation for the Open MAGO Kit codebase.
"""

from __future__ import annotations

from core.store import StateStore
from web.vhost_discover import discover_vhosts


class _Resp:
    def __init__(self, status_code=200, text='', content=b'base'):
        self.status_code = status_code
        self.text = text
        self.content = content
        self.headers = {}


def test_vhost_discover_checkpoint_resume(monkeypatch, tmp_path):
    calls: list[str] = []

    def fake_fetch(url, headers=None, timeout=8, allow_redirects=False):
        host = (headers or {}).get('Host', '')
        calls.append(host)
        if host.startswith('unlikely-'):
            return _Resp(200, 'baseline', b'baseline')
        if host == 'admin.example.com':
            return _Resp(200, 'admin', b'admin-page')
        return _Resp(200, 'baseline', b'baseline')

    store = StateStore(db_path=tmp_path / 'state.db')
    first = discover_vhosts(
        'http://1.2.3.4',
        domain='example.com',
        wordlist=['admin.example.com', 'dev.example.com'],
        fetch=fake_fetch,
        threads=1,
        checkpoint_id='vh-1',
        store=store,
        async_mode=True,
    )
    assert first['count'] == 1
    assert first['resumed'] is False
    first_calls = list(calls)

    second = discover_vhosts(
        'http://1.2.3.4',
        domain='example.com',
        wordlist=['admin.example.com', 'dev.example.com'],
        fetch=fake_fetch,
        threads=1,
        checkpoint_id='vh-1',
        store=store,
        async_mode=True,
    )
    assert second['count'] == 1
    assert second['resumed'] is True
    # baseline is re-fetched, but candidate hosts should not be re-probed
    assert len(calls) == len(first_calls) + 1
    assert calls[-1].startswith('unlikely-')
