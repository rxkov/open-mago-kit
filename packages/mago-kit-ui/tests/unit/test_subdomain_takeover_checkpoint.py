"""
Module: packages/mago-kit-ui/tests/unit/test_subdomain_takeover_checkpoint.py

Repository documentation for the Open MAGO Kit codebase.
"""

from __future__ import annotations

from core.store import StateStore
from web.subdomain_takeover import check_takeovers


def test_subdomain_takeover_checkpoint_resume(tmp_path):
    calls: list[str] = []

    def fake_check(sub: str):
        calls.append(sub)
        if sub == "old.example.com":
            return {"subdomain": sub, "cname": "x.github.io", "vendor": "github.io", "resolves": False, "vulnerable": True}
        return {"subdomain": sub, "cname": None, "vulnerable": False}

    store = StateStore(db_path=tmp_path / "state.db")
    subs = ["www.example.com", "old.example.com", "api.example.com"]

    first = check_takeovers("example.com", subs, check_fn=fake_check, checkpoint_id="tk-1", store=store, async_mode=True)
    assert first["checked"] == 3
    assert len(first["vulnerable"]) == 1
    assert first["resumed"] is False
    assert len(calls) == 3

    second = check_takeovers("example.com", subs, check_fn=fake_check, checkpoint_id="tk-1", store=store, async_mode=True)
    assert second["checked"] == 3
    assert len(second["vulnerable"]) == 1
    assert second["resumed"] is True
    assert len(calls) == 3  # resumed, no new checks
