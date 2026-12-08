"""
Module: packages/mago-kit-ui/tests/unit/test_cors_audit_checkpoint.py

Repository documentation for the Open MAGO Kit codebase.
"""

from __future__ import annotations

from core.store import StateStore
from web.cors_audit import audit_cors


class _Resp:
    def __init__(self, headers=None):
        self.status_code = 200
        self.headers = headers or {}
        self.text = ''
        self.content = b''


def test_cors_audit_active_checkpoint_resume(tmp_path):
    calls = []

    def fake_fetch(url, headers=None, timeout=10):
        origin = (headers or {}).get('Origin')
        calls.append(origin)
        # reflect evil origin and one probe
        if origin in ('https://evil.example', 'null'):
            return _Resp({'Access-Control-Allow-Origin': origin, 'Access-Control-Allow-Credentials': 'true'})
        return _Resp({'Access-Control-Allow-Origin': 'https://example.com'})

    store = StateStore(db_path=tmp_path / 'state.db')
    first = audit_cors('https://example.com', fetch=fake_fetch, active=True, checkpoint_id='cors-1', store=store, async_mode=True)
    assert first['ok'] is False
    assert any(f['code'] == 'cors.null_origin' for f in first['findings'])
    assert first['resumed'] is False
    first_calls = len(calls)

    second = audit_cors('https://example.com', fetch=fake_fetch, active=True, checkpoint_id='cors-1', store=store, async_mode=True)
    assert second['resumed'] is True
    assert any(f['code'] == 'cors.null_origin' for f in second['findings'])
    # only baseline call repeated, probes should not be repeated
    assert len(calls) == first_calls + 1
