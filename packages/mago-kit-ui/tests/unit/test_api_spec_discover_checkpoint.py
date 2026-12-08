"""
Module: packages/mago-kit-ui/tests/unit/test_api_spec_discover_checkpoint.py

Repository documentation for the Open MAGO Kit codebase.
"""

from __future__ import annotations

from core.store import StateStore
from web.api_spec_discover import discover_api_specs


class _Resp:
    def __init__(self, status_code=200, text=''):
        self.status_code = status_code
        self.text = text
        self.content = text.encode()
        self.headers = {}


def test_api_spec_discover_checkpoint_resume(tmp_path):
    calls: list[str] = []

    def fake_fetch(url, timeout=10):
        calls.append(url)
        if url.endswith('/openapi.json'):
            return _Resp(200, '{"openapi":"3.0.0","info":{"title":"Demo","version":"1.0"},"paths":{}}')
        return _Resp(404, '')

    store = StateStore(db_path=tmp_path / 'state.db')
    first = discover_api_specs('https://example.com', fetch=fake_fetch, checkpoint_id='api-1', store=store, async_mode=True)
    assert first['count'] == 2
    assert {f['path'] for f in first['found']} == {'/openapi.json', '/.well-known/openapi.json'}
    assert first['resumed'] is False
    first_calls = len(calls)

    second = discover_api_specs('https://example.com', fetch=fake_fetch, checkpoint_id='api-1', store=store, async_mode=True)
    assert second['count'] == 2
    assert second['resumed'] is True
    assert len(calls) == first_calls
