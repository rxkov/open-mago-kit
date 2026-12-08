"""
Module: packages/mago-kit-ui/tests/unit/test_http_methods_checkpoint.py

Repository documentation for the Open MAGO Kit codebase.
"""

from __future__ import annotations

from core.store import StateStore
from web.http_methods import audit_http_methods


class _Resp:
    def __init__(self, status_code=200, headers=None):
        self.status_code = status_code
        self.headers = headers or {}
        self.text = ''
        self.content = b''


def test_http_methods_probe_checkpoint_resume(tmp_path):
    calls = []

    def fake_fetch(url, method='OPTIONS', timeout=10):
        calls.append(method)
        if method == 'OPTIONS':
            return _Resp(200, {'Allow': 'GET, HEAD, OPTIONS'})
        if method == 'TRACE':
            return _Resp(200, {})
        return _Resp(405, {})

    store = StateStore(db_path=tmp_path / 'state.db')
    first = audit_http_methods('https://example.com', fetch=fake_fetch, probe=True, methods=['GET', 'TRACE'], checkpoint_id='hm-1', store=store, async_mode=True)
    assert first['resumed'] is False
    assert any(r['method'] == 'TRACE' and r['status'] == 200 for r in first['probe_results'])
    first_calls = list(calls)

    second = audit_http_methods('https://example.com', fetch=fake_fetch, probe=True, methods=['GET', 'TRACE'], checkpoint_id='hm-1', store=store, async_mode=True)
    assert second['resumed'] is True
    # OPTIONS is called again (baseline), but GET/TRACE probes should not be repeated
    assert calls.count('GET') == 1
    assert calls.count('TRACE') == 1
    assert len(calls) == len(first_calls) + 1
