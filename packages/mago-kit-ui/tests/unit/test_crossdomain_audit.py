"""
Module: packages/mago-kit-ui/tests/unit/test_crossdomain_audit.py

Repository documentation for the Open MAGO Kit codebase.
"""

from web.crossdomain_audit import audit_crossdomain


class R:
    def __init__(self, text, status=200):
        self.text = text
        self.status_code = status
        self.headers = {}
        self.content = text.encode()


def test_crossdomain_wildcard():
    def fetch(url, timeout=10):
        if url.endswith('/crossdomain.xml'):
            return R('<cross-domain-policy><allow-access-from domain="*" /></cross-domain-policy>')
        return R('', 404)
    res = audit_crossdomain('https://ex.test', fetch=fetch)
    assert res['count'] == 1
    assert res['findings'][0]['severity'] == 'medium'


def test_crossdomain_specific():
    def fetch(url, timeout=10):
        if url.endswith('/crossdomain.xml'):
            return R('<cross-domain-policy><allow-access-from domain="example.com" /></cross-domain-policy>')
        return R('', 404)
    res = audit_crossdomain('https://ex.test', fetch=fetch)
    assert res['count'] == 1
    assert res['findings'][0]['severity'] == 'low'

from core.store import StateStore
from web.crossdomain_audit import audit_crossdomain_many


def test_crossdomain_many_checkpoint_resume(tmp_path):
    calls = []

    def fetch(url, timeout=10):
        calls.append(url)
        if url.endswith('/crossdomain.xml'):
            return R('<cross-domain-policy><allow-access-from domain="*" /></cross-domain-policy>')
        return R('', 404)

    store = StateStore(db_path=tmp_path / "state.db")
    first = audit_crossdomain_many(["https://a.test", "https://b.test"], fetch=fetch, checkpoint_id="cd-1", store=store, async_mode=True, concurrency=2)
    assert first["count"] == 2
    assert first["resumed"] is False

    second = audit_crossdomain_many(["https://a.test", "https://b.test"], fetch=fetch, checkpoint_id="cd-1", store=store, async_mode=True, concurrency=2)
    assert second["count"] == 2
    assert second["resumed"] is True
    # 2 targets * 2 files each = 4 fetches on first run only
    assert len(calls) == 4
