"""
Module: packages/mago-kit-ui/tests/unit/test_cookie_audit.py

Repository documentation for the Open MAGO Kit codebase.
"""

from typing import ClassVar

from web.cookie_audit import audit_cookies


class R:
    status_code = 200
    text = ""
    content = b""
    headers: ClassVar[dict[str, str]] = {"Set-Cookie": "session=abc; Path=/"}
    cookies: ClassVar[list[dict[str, str]]] = []


def test_cookie_audit_flags_missing():
    res = audit_cookies("https://ex.test", fetch=lambda url, timeout=10: R())
    assert res["count"] >= 1
    assert any("Secure" in f["title"] for f in res["findings"])

from core.store import StateStore
from web.cookie_audit import audit_cookies_many


def test_cookie_audit_many_checkpoint_resume(tmp_path):
    calls = []

    def fetch(url, timeout=10):
        calls.append(url)
        return R()

    store = StateStore(db_path=tmp_path / "state.db")
    first = audit_cookies_many(["https://a.test", "https://b.test"], fetch=fetch, checkpoint_id="ca-1", store=store, async_mode=True, concurrency=2)
    assert first["count"] == 2
    assert first["resumed"] is False

    second = audit_cookies_many(["https://a.test", "https://b.test"], fetch=fetch, checkpoint_id="ca-1", store=store, async_mode=True, concurrency=2)
    assert second["count"] == 2
    assert second["resumed"] is True
    assert len(calls) == 2
