"""
Module: packages/mago-kit-ui/tests/unit/test_commoncrawl_wayback_checkpoint.py

Repository documentation for the Open MAGO Kit codebase.
"""

from __future__ import annotations

from core.store import StateStore
from recon.commoncrawl_urls import harvest_commoncrawl
from recon.wayback_urls import harvest_wayback


class _Resp:
    def __init__(self, status_code=200, text=""):
        self.status_code = status_code
        self.text = text
        self.headers = {}


def test_commoncrawl_checkpoint_resume_and_rate_limit(monkeypatch, tmp_path):
    calls: list[str] = []
    waits = []

    class FakeLimiter:
        def __init__(self, rate, **kwargs):
            self.rate = rate
        def wait(self):
            waits.append(1)
            return 1.0

    def fake_fetch(url, params=None, timeout=20):
        calls.append(url)
        if url.endswith('collinfo.json'):
            return _Resp(200, '[{"cdx-api":"https://index.example/cdx"}]')
        return _Resp(200, "https://example.com/a\nhttps://example.com/b\n")

    monkeypatch.setattr('recon.commoncrawl_urls.RateLimiter', FakeLimiter)
    store = StateStore(db_path=tmp_path / 'state.db')

    first = harvest_commoncrawl('example.com', limit=10, fetch=fake_fetch, rate=2.0, checkpoint_id='cc-1', store=store)
    assert first['count'] == 2
    assert first['resumed'] is False
    assert len(calls) == 2

    second = harvest_commoncrawl('example.com', limit=10, fetch=fake_fetch, rate=2.0, checkpoint_id='cc-1', store=store)
    assert second['count'] == 2
    assert second['resumed'] is True
    assert len(calls) == 2  # no new fetches


def test_wayback_checkpoint_resume_and_rate_limit(monkeypatch, tmp_path):
    calls: list[str] = []

    class FakeLimiter:
        def __init__(self, rate, **kwargs):
            self.rate = rate
        def wait(self):
            return 1.0

    def fake_fetch(url, params=None, timeout=20):
        calls.append(url)
        return _Resp(200, "https://example.com/old\nhttps://example.com/old2\n")

    monkeypatch.setattr('recon.wayback_urls.RateLimiter', FakeLimiter)
    store = StateStore(db_path=tmp_path / 'state.db')

    first = harvest_wayback('example.com', limit=10, fetch=fake_fetch, rate=2.0, checkpoint_id='wb-1', store=store)
    assert first['count'] == 2
    assert first['resumed'] is False
    assert len(calls) == 1

    second = harvest_wayback('example.com', limit=10, fetch=fake_fetch, rate=2.0, checkpoint_id='wb-1', store=store)
    assert second['count'] == 2
    assert second['resumed'] is True
    assert len(calls) == 1
