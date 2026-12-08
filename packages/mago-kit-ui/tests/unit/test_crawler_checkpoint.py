"""
Module: packages/mago-kit-ui/tests/unit/test_crawler_checkpoint.py

Repository documentation for the Open MAGO Kit codebase.
"""

from __future__ import annotations

from core.store import StateStore
from web.crawler import crawl_surface


class _Resp:
    def __init__(self, status_code=200, text="", content=None):
        self.status_code = status_code
        self.text = text
        self.content = content if content is not None else text.encode()
        self.headers = {}


def test_crawl_surface_checkpoint_resume_and_rate_limit(monkeypatch, tmp_path):
    calls: list[str] = []
    waits: list[float] = []

    class FakeLimiter:
        def __init__(self, rate, **kwargs):
            self.rate = rate
        def wait(self):
            waits.append(1.0)
            return 1.0

    def fake_fetch(url, timeout=10):
        calls.append(url)
        if url.endswith('/robots.txt'):
            return _Resp(200, "User-agent: *\nDisallow: /private\nSitemap: https://example.com/sitemap.xml\n")
        if url.endswith('/sitemap.xml'):
            return _Resp(200, "<urlset><url><loc>https://example.com/a</loc></url></urlset>")
        if url == 'https://example.com/':
            return _Resp(200, '<a href="/a">A</a><a href="/b">B</a>')
        if url == 'https://example.com/a':
            return _Resp(200, '<a href="/c">C</a>')
        return _Resp(404, '')

    monkeypatch.setattr('web.crawler.RateLimiter', FakeLimiter)
    store = StateStore(db_path=tmp_path / 'state.db')

    first = crawl_surface(
        'https://example.com/',
        fetch=fake_fetch,
        max_pages=2,
        rate=5.0,
        checkpoint_id='crawl-1',
        store=store,
        async_mode=True,
        concurrency=2,
    )
    assert first['visited_count'] == 2
    assert 'https://example.com/a' in first['links']
    assert first['resumed'] is False
    first_calls = list(calls)
    first_waits = len(waits)

    second = crawl_surface(
        'https://example.com/',
        fetch=fake_fetch,
        max_pages=2,
        rate=5.0,
        checkpoint_id='crawl-1',
        store=store,
        async_mode=True,
        concurrency=2,
    )
    assert second['visited_count'] == 2
    assert second['resumed'] is True
    assert calls == first_calls  # no new fetches
    assert len(waits) == first_waits
    assert store.load_run('crawl-1')['status'] == 'done'
