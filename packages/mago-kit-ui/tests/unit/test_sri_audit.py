"""
Module: packages/mago-kit-ui/tests/unit/test_sri_audit.py

Repository documentation for the Open MAGO Kit codebase.
"""

from web.sri_audit import audit_sri


class R:
    def __init__(self, text, status=200, url='https://ex.test'):
        self.text = text
        self.status_code = status
        self.headers = {}
        self.content = text.encode()
        self.url = url

def test_sri_audit():
    html = '''
    <script src="https://cdn.other.com/lib.js"></script>
    <script src="https://ex.test/local.js"></script>
    <script src="https://cdn.other.com/safe.js" integrity="sha256-abc"></script>
    '''
    def fetch(url, timeout=10):
        return R(html, 200, url)
    res = audit_sri('https://ex.test', fetch=fetch)
    assert res['count'] == 1
    assert res['findings'][0]['url'] == 'https://cdn.other.com/lib.js'

from core.store import StateStore
from web.sri_audit import audit_sri_many


def test_sri_audit_many_checkpoint_resume(tmp_path):
    calls = []
    html = '<script src="https://cdn.other.com/lib.js"></script>'

    def fetch(url, timeout=10):
        calls.append(url)
        return R(html, 200, url)

    store = StateStore(db_path=tmp_path / "state.db")
    first = audit_sri_many(["https://a.test", "https://b.test"], fetch=fetch, checkpoint_id="sri-1", store=store, async_mode=True, concurrency=2)
    assert first["count"] == 2
    assert first["resumed"] is False

    second = audit_sri_many(["https://a.test", "https://b.test"], fetch=fetch, checkpoint_id="sri-1", store=store, async_mode=True, concurrency=2)
    assert second["count"] == 2
    assert second["resumed"] is True
    assert len(calls) == 2
