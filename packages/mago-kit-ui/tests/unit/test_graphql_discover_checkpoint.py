"""
Module: packages/mago-kit-ui/tests/unit/test_graphql_discover_checkpoint.py

Repository documentation for the Open MAGO Kit codebase.
"""

from __future__ import annotations

from core.store import StateStore
from web.graphql_discover import discover_graphql


class _Resp:
    def __init__(self, status_code=200, text='{}', headers=None):
        self.status_code = status_code
        self.text = text
        self.content = text.encode()
        self.headers = headers or {}


def test_graphql_discover_checkpoint_resume(tmp_path):
    calls: list[str] = []

    def fake_fetch(url, method='POST', json=None, json_body=None, timeout=10):
        calls.append(url)
        if url.endswith('/graphql'):
            return _Resp(200, '{"data":{"__typename":"Query"}}', {'content-type': 'application/json'})
        return _Resp(404, 'not found', {'content-type': 'text/html'})

    store = StateStore(db_path=tmp_path / 'state.db')
    first = discover_graphql('https://example.com', fetch=fake_fetch, checkpoint_id='gql-1', store=store, async_mode=True)
    assert first['count'] == 3
    assert first['resumed'] is False
    first_calls = len(calls)

    second = discover_graphql('https://example.com', fetch=fake_fetch, checkpoint_id='gql-1', store=store, async_mode=True)
    assert second['count'] == 3
    assert second['resumed'] is True
    assert len(calls) == first_calls
