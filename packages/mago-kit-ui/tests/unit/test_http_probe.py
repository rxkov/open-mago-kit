"""
Module: packages/mago-kit-ui/tests/unit/test_http_probe.py

Repository documentation for the Open MAGO Kit codebase.
"""

from web.http_probe import probe_http


class R:
    def __init__(self, text, status=200, url='https://ex.test'):
        self.text = text
        self.status_code = status
        self.headers = {'Content-Type': 'text/html'}
        self.content = text.encode()
        self.url = url
        self.history = []

def test_http_probe_domain():
    def fetch(url, timeout=10):
        if url.startswith('https://'):
            return R('<html><title>Example</title></html>', 200, url)
        raise Exception('no http')
    res = probe_http('ex.test', fetch=fetch)
    assert res['count'] >= 1
    assert res['live'][0]['title'] == 'Example'
    assert res['live'][0]['status'] == 200

from core.store import StateStore
from web.http_probe import probe_http_many


def test_http_probe_many_checkpoint_resume(tmp_path):
    calls = []

    def fetch(url, timeout=10):
        calls.append(url)
        return R('<html><title>Example</title></html>', 200, url)

    store = StateStore(db_path=tmp_path / "state.db")
    first = probe_http_many(["https://a.test", "https://b.test"], fetch=fetch, checkpoint_id="hp-1", store=store, async_mode=True, concurrency=2)
    assert first["count"] == 2
    assert first["resumed"] is False

    second = probe_http_many(["https://a.test", "https://b.test"], fetch=fetch, checkpoint_id="hp-1", store=store, async_mode=True, concurrency=2)
    assert second["count"] == 2
    assert second["resumed"] is True
    assert len(calls) == 2
