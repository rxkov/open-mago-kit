"""
Module: packages/mago-kit-ui/tests/unit/test_clickjacking.py

Repository documentation for the Open MAGO Kit codebase.
"""

from web.clickjacking import audit_clickjacking


class R:
    def __init__(self, headers):
        self.headers=headers
        self.status_code=200
        self.text=''
        self.content=b''
def test_clickjacking_missing():
    res=audit_clickjacking('https://ex.test', fetch=lambda url, timeout=10: R({}))
    assert res['protected'] is False

from core.store import StateStore
from web.clickjacking import audit_clickjacking_many


def test_clickjacking_many_checkpoint_resume(tmp_path):
    calls = []

    def fetch(url, timeout=10):
        calls.append(url)
        return R({})

    store = StateStore(db_path=tmp_path / "state.db")
    first = audit_clickjacking_many(["https://a.test", "https://b.test"], fetch=fetch, checkpoint_id="cj-1", store=store, async_mode=True, concurrency=2)
    assert first["count"] == 2
    assert first["resumed"] is False

    second = audit_clickjacking_many(["https://a.test", "https://b.test"], fetch=fetch, checkpoint_id="cj-1", store=store, async_mode=True, concurrency=2)
    assert second["count"] == 2
    assert second["resumed"] is True
    assert len(calls) == 2
