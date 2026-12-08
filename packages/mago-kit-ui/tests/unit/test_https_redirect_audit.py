"""
Module: packages/mago-kit-ui/tests/unit/test_https_redirect_audit.py

Repository documentation for the Open MAGO Kit codebase.
"""

from web.https_redirect_audit import audit_https_redirect


class R:
    def __init__(self, url, headers=None, status=200):
        self.url = url
        self.headers = headers or {}
        self.status_code = status
        self.text = ''
        self.content = b''

def test_https_redirect_ok():
    def fetch(url, timeout=10, allow_redirects=True):
        if url.startswith('http://'):
            return R('https://ex.test/', headers={})
        return R('https://ex.test/', headers={'Strict-Transport-Security': 'max-age=31536000'})
    res = audit_https_redirect('ex.test', fetch=fetch)
    assert res['redirects_to_https'] is True
    assert not any('Missing HSTS' in f['title'] for f in res['findings'])

from core.store import StateStore
from web.https_redirect_audit import audit_https_redirect_many


def test_https_redirect_many_checkpoint_resume(tmp_path):
    calls = []

    def fetch(url, timeout=10, allow_redirects=True):
        calls.append(url)
        if url.startswith('http://'):
            return R('https://ex.test/', headers={})
        return R('https://ex.test/', headers={'Strict-Transport-Security': 'max-age=31536000'})

    store = StateStore(db_path=tmp_path / "state.db")
    first = audit_https_redirect_many(["a.test", "b.test"], fetch=fetch, checkpoint_id="hra-1", store=store, async_mode=True, concurrency=2)
    assert first["count"] == 2
    assert first["resumed"] is False

    second = audit_https_redirect_many(["a.test", "b.test"], fetch=fetch, checkpoint_id="hra-1", store=store, async_mode=True, concurrency=2)
    assert second["count"] == 2
    assert second["resumed"] is True
    # each target does 2 fetches (http + https) on first run only
    assert len(calls) == 4
