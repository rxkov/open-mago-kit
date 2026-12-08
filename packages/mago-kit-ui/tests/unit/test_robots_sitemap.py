"""
Module: packages/mago-kit-ui/tests/unit/test_robots_sitemap.py

Repository documentation for the Open MAGO Kit codebase.
"""

from web.robots_sitemap import fetch_robots_sitemap


class R:
    def __init__(self, text, status=200):
        self.text = text
        self.status_code = status
        self.headers = {}
        self.content = text.encode()

def test_robots_sitemap():
    def fetch(url, timeout=10):
        if url.endswith('/robots.txt'):
            return R('User-agent: *\nDisallow: /admin\nSitemap: https://ex.test/sitemap.xml\n')
        if url.endswith('/sitemap.xml'):
            return R('<?xml version="1.0"?><urlset><url><loc>https://ex.test/a</loc></url></urlset>')
        return R('', 404)
    res = fetch_robots_sitemap('https://ex.test', fetch=fetch)
    assert '/admin' in res['paths']
    assert res['sitemap_xml']['count'] == 1

from core.store import StateStore
from web.robots_sitemap import fetch_robots_sitemap_many


def test_robots_sitemap_many_checkpoint_resume(tmp_path):
    calls = []

    def fetch(url, timeout=10):
        calls.append(url)
        if url.endswith('/robots.txt'):
            return R('User-agent: *\nDisallow: /admin\nSitemap: https://ex.test/sitemap.xml\n')
        if url.endswith('/sitemap.xml'):
            return R('<?xml version="1.0"?><urlset><url><loc>https://ex.test/a</loc></url></urlset>')
        return R('', 404)

    store = StateStore(db_path=tmp_path / "state.db")
    first = fetch_robots_sitemap_many(["https://a.test", "https://b.test"], fetch=fetch, checkpoint_id="rs-1", store=store, async_mode=True, concurrency=2)
    assert first["count"] == 2
    assert first["resumed"] is False

    second = fetch_robots_sitemap_many(["https://a.test", "https://b.test"], fetch=fetch, checkpoint_id="rs-1", store=store, async_mode=True, concurrency=2)
    assert second["count"] == 2
    assert second["resumed"] is True
    # 2 targets * 2 fetches each on first run only
    assert len(calls) == 4
