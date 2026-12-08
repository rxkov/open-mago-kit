"""
Module: packages/mago-kit-ui/tests/unit/test_cms_detect.py

Repository documentation for the Open MAGO Kit codebase.
"""

from typing import ClassVar

from web.cms_detect import detect_cms


class R:
    status_code = 200
    text = '<meta name="generator" content="WordPress 6.5"><link rel="https://api.w.org/">/wp-content/'
    headers: ClassVar[dict[str, str]] = {"x-powered-by": "PHP"}


def test_detect_cms_wordpress():
    res = detect_cms("https://ex.test", fetch=lambda u, **k: R())
    assert any(c["name"].lower() == "wordpress" for c in res["cms"])


def test_detect_cms_active_probe():
    class R2:
        status_code = 200
        text = "hello"
        headers: ClassVar[dict[str, str]] = {}
        cookies: ClassVar[dict[str, str]] = {}

    def fetch(u, **k):
        if u.endswith("/wp-login.php"):
            r = R2()
            r.text = "wp-login form"
            return r
        return R2()

    res = detect_cms("https://ex.test", fetch=fetch, active=True)
    assert res["active"] is True
    assert any(c["name"].lower() == "wordpress" for c in res["cms"])

from core.store import StateStore
from web.cms_detect import detect_cms_many


def test_detect_cms_many_checkpoint_resume(tmp_path):
    calls = []

    def fetch(u, **k):
        calls.append(u)
        return R()

    store = StateStore(db_path=tmp_path / "state.db")
    first = detect_cms_many(["https://a.test", "https://b.test"], fetch=fetch, active=False, checkpoint_id="cms-1", store=store, async_mode=True, concurrency=2)
    assert first["count"] == 2
    assert first["resumed"] is False

    second = detect_cms_many(["https://a.test", "https://b.test"], fetch=fetch, active=False, checkpoint_id="cms-1", store=store, async_mode=True, concurrency=2)
    assert second["count"] == 2
    assert second["resumed"] is True
    assert len(calls) == 2
