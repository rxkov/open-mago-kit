"""
Module: packages/mago-kit-ui/tests/unit/test_waf_detect.py

Repository documentation for the Open MAGO Kit codebase.
"""

from typing import ClassVar

from web.waf_detect import detect_waf


class R:
    status_code = 403
    text = "Access denied by Cloudflare"
    headers: ClassVar[dict[str, str]] = {"server": "cloudflare", "cf-ray": "abc"}


def test_detect_waf_cloudflare():
    res = detect_waf("https://ex.test", fetch=lambda u, **k: R())
    names = {w["name"] for w in res["wafs"]}
    assert "cloudflare" in {n.lower() for n in names}


def test_detect_waf_datadome():
    class R2:
        status_code = 403
        text = "blocked"
        headers: ClassVar[dict[str, str]] = {"x-datadome": "abc"}
        cookies: ClassVar[dict[str, str]] = {}

    res = detect_waf("https://ex.test", fetch=lambda u, **k: R2())
    assert any(w["name"] == "DataDome" for w in res["wafs"])

from core.store import StateStore
from web.waf_detect import detect_waf_many


def test_detect_waf_many_checkpoint_resume(tmp_path):
    calls = []

    def fetch(u, **k):
        calls.append(u)
        return R()

    store = StateStore(db_path=tmp_path / "state.db")
    first = detect_waf_many(["https://a.test", "https://b.test"], fetch=fetch, checkpoint_id="waf-1", store=store, async_mode=True, concurrency=2)
    assert first["count"] == 2
    assert first["resumed"] is False

    second = detect_waf_many(["https://a.test", "https://b.test"], fetch=fetch, checkpoint_id="waf-1", store=store, async_mode=True, concurrency=2)
    assert second["count"] == 2
    assert second["resumed"] is True
    assert len(calls) == 2
