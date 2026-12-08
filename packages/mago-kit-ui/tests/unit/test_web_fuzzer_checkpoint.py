"""
Module: packages/mago-kit-ui/tests/unit/test_web_fuzzer_checkpoint.py

Repository documentation for the Open MAGO Kit codebase.
"""

from __future__ import annotations

from core.store import StateStore
from web.fuzzing.web_fuzzer import _probe_paths


class _Resp:
    def __init__(self, status_code=404, content=b''):
        self.status_code = status_code
        self.content = content
        self.headers = {}


def test_web_fuzzer_checkpoint_resume_and_rate_limit(monkeypatch, tmp_path):
    calls: list[str] = []
    waits: list[float] = []

    class FakeLimiter:
        def __init__(self, rate, **kwargs):
            self.rate = rate
        def wait(self):
            waits.append(1.0)
            return 1.0

    def fake_fetch(url, timeout=8, allow_redirects=False):
        calls.append(url)
        if url.endswith('/admin'):
            return _Resp(200, b'admin')
        return _Resp(404, b'')

    monkeypatch.setattr('web.fuzzing.web_fuzzer.RateLimiter', FakeLimiter)
    store = StateStore(db_path=tmp_path / 'state.db')

    first = _probe_paths(
        'https://example.com',
        ['admin', 'login', 'robots.txt'],
        threads=1,
        fetch=fake_fetch,
        rate=2.0,
        checkpoint_id='wf-1',
        store=store,
        async_mode=True,
    )
    assert first['probed'] == 3
    assert len(first['results']) == 1
    assert first['resumed'] is False
    assert len(calls) == 3
    assert len(waits) == 3

    second = _probe_paths(
        'https://example.com',
        ['admin', 'login', 'robots.txt'],
        threads=1,
        fetch=fake_fetch,
        rate=2.0,
        checkpoint_id='wf-1',
        store=store,
        async_mode=True,
    )
    assert second['probed'] == 3
    assert len(second['results']) == 1
    assert second['resumed'] is True
    assert len(calls) == 3
    assert len(waits) == 3
    assert store.load_run('wf-1')['status'] == 'done'

