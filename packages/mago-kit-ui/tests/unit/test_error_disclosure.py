"""
Module: packages/mago-kit-ui/tests/unit/test_error_disclosure.py

Repository documentation for the Open MAGO Kit codebase.
"""

from web.error_disclosure import audit_error_disclosure


class R:
    def __init__(self, text, status=500):
        self.text = text
        self.status_code = status
        self.headers = {}
        self.content = text.encode()

def test_error_disclosure_stacktrace():
    def fetch(url, timeout=10):
        return R('Traceback (most recent call last):\n  File "app.py"', 500)
    res = audit_error_disclosure('https://ex.test', fetch=fetch)
    assert res['count'] >= 1
    assert any(f['type'] == 'stack_trace' for f in res['findings'])

from core.store import StateStore
from web.error_disclosure import audit_error_disclosure_many


def test_error_disclosure_many_checkpoint_resume(tmp_path):
    calls = []

    def fetch(url, timeout=10):
        calls.append(url)
        return R('Traceback (most recent call last):\n  File "app.py"', 500)

    store = StateStore(db_path=tmp_path / "state.db")
    first = audit_error_disclosure_many(["https://a.test", "https://b.test"], fetch=fetch, checkpoint_id="ed-1", store=store, async_mode=True, concurrency=2)
    assert first["count"] == 2
    assert first["resumed"] is False

    second = audit_error_disclosure_many(["https://a.test", "https://b.test"], fetch=fetch, checkpoint_id="ed-1", store=store, async_mode=True, concurrency=2)
    assert second["count"] == 2
    assert second["resumed"] is True
    assert len(calls) == 2
