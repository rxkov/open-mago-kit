"""
Module: packages/mago-kit-ui/tests/unit/test_permissions_policy_audit.py

Repository documentation for the Open MAGO Kit codebase.
"""

from web.permissions_policy_audit import audit_permissions_policy


class R:
    def __init__(self, headers=None):
        self.status_code = 200
        self.headers = headers or {}
        self.text = ""
        self.content = b""


def test_permissions_policy_missing():
    res = audit_permissions_policy("https://ex.test", fetch=lambda u, timeout=10: R({}))
    assert any(f["title"] == "Missing Permissions-Policy" for f in res["findings"])


def test_permissions_policy_wildcard():
    res = audit_permissions_policy("https://ex.test", fetch=lambda u, timeout=10: R({"Permissions-Policy": "camera=*, geolocation=()"}))
    assert any("camera" in f["title"] for f in res["findings"])
    assert res["count"] == 1

from core.store import StateStore
from web.permissions_policy_audit import audit_permissions_policy_many


def test_permissions_policy_many_checkpoint_resume(tmp_path):
    calls = []

    def fetch(u, timeout=10):
        calls.append(u)
        return R({})

    store = StateStore(db_path=tmp_path / "state.db")
    first = audit_permissions_policy_many(["https://a.test", "https://b.test"], fetch=fetch, checkpoint_id="pp-1", store=store, async_mode=True, concurrency=2)
    assert first["count"] == 2
    assert first["resumed"] is False

    second = audit_permissions_policy_many(["https://a.test", "https://b.test"], fetch=fetch, checkpoint_id="pp-1", store=store, async_mode=True, concurrency=2)
    assert second["count"] == 2
    assert second["resumed"] is True
    assert len(calls) == 2
