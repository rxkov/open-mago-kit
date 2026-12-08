"""
Module: packages/mago-kit-ui/tests/unit/test_param_discover_checkpoint.py

Repository documentation for the Open MAGO Kit codebase.
"""

from __future__ import annotations

from core.store import StateStore
from web.param_discover import discover_params


class _Resp:
    def __init__(self, status_code=200, text='<html></html>', content=b'<html></html>'):
        self.status_code = status_code
        self.text = text
        self.content = content
        self.headers = {}


def test_param_discover_checkpoint_resume(monkeypatch, tmp_path):
    calls: list[str] = []
    waits: list[float] = []

    class FakeLimiter:
        def __init__(self, rate, **kwargs):
            self.rate = rate
        def wait(self):
            waits.append(1.0)
            return 1.0

    def fake_fetch(url, method='GET', data=None, timeout=8, allow_redirects=True):
        calls.append(f"{method}:{url}:{sorted((data or {}).keys())}")
        # baseline
        if data is None and 'mago1' not in url:
            return _Resp(200, '<html><form><input name="email"></form></html>', b'<html><form><input name="email"></form></html>')
        # active probe: 'id' changes response
        if (data and 'id' in data) or 'id=mago1' in url:
            return _Resp(500, 'err', b'err')
        return _Resp(200, '<html></html>', b'<html></html>')

    monkeypatch.setattr('web.param_discover.RateLimiter', FakeLimiter)
    store = StateStore(db_path=tmp_path / 'state.db')

    first = discover_params(
        'https://example.com/?q=1',
        fetch=fake_fetch,
        active=True,
        wordlist=['id', 'page'],
        method='GET',
        rate=2.0,
        checkpoint_id='pd-1',
        store=store,
        async_mode=True,
        concurrency=2,
    )
    assert first['resumed'] is False
    assert 'email' in first['passive_params']
    assert any(p['name'] == 'id' for p in first['active_params'])
    first_probe_calls = [c for c in calls if 'id=mago1' in c or 'page=mago1' in c or "'id'" in c or "'page'" in c]

    second = discover_params(
        'https://example.com/?q=1',
        fetch=fake_fetch,
        active=True,
        wordlist=['id', 'page'],
        method='GET',
        rate=2.0,
        checkpoint_id='pd-1',
        store=store,
        async_mode=True,
        concurrency=2,
    )
    assert second['resumed'] is True
    assert any(p['name'] == 'id' for p in second['active_params'])
    second_probe_calls = [c for c in calls if 'id=mago1' in c or 'page=mago1' in c or "'id'" in c or "'page'" in c]
    assert len(second_probe_calls) == len(first_probe_calls)
