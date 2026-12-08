"""
Module: packages/mago-kit-ui/tests/unit/test_mixed_content_audit.py

Repository documentation for the Open MAGO Kit codebase.
"""

from web.mixed_content_audit import audit_mixed_content


class R:
    def __init__(self, text, status=200):
        self.text = text
        self.status_code = status
        self.headers = {}
        self.content = text.encode()

def test_mixed_content():
    html = '<html><script src="http://evil.test/x.js"></script><img src="https://ok.test/a.png"></html>'
    def fetch(url, timeout=10):
        return R(html)
    res = audit_mixed_content('https://ex.test', fetch=fetch)
    assert res['count'] == 1
    assert 'http://evil.test/x.js' in res['findings'][0]['detail']

from core.store import StateStore
from web.mixed_content_audit import audit_mixed_content_many


def test_mixed_content_many_checkpoint_resume(tmp_path):
    calls = []
    html = '<html><script src="http://evil.test/x.js"></script></html>'

    def fetch(url, timeout=10):
        calls.append(url)
        return R(html)

    store = StateStore(db_path=tmp_path / "state.db")
    first = audit_mixed_content_many(["https://a.test", "https://b.test"], fetch=fetch, checkpoint_id="mc-1", store=store, async_mode=True, concurrency=2)
    assert first["count"] == 2
    assert first["resumed"] is False

    second = audit_mixed_content_many(["https://a.test", "https://b.test"], fetch=fetch, checkpoint_id="mc-1", store=store, async_mode=True, concurrency=2)
    assert second["count"] == 2
    assert second["resumed"] is True
    assert len(calls) == 2
