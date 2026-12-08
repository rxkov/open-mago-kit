"""
Module: packages/mago-kit-ui/tests/unit/test_subdomain_aggregate_checkpoint.py

Repository documentation for the Open MAGO Kit codebase.
"""

from __future__ import annotations

from core.store import StateStore
from recon import subdomain_aggregate


def test_subdomain_aggregate_checkpoint_resume_and_rate_limit(monkeypatch, tmp_path):
    calls: list[str] = []
    waits: list[float] = []

    class FakeLimiter:
        def __init__(self, rate, **kwargs):
            self.rate = rate

        def wait(self):
            waits.append(1.0)
            return 1.0

    def fake_crtsh(domain, fetch=None, timeout=20):
        calls.append("crtsh")
        return {"subdomains": [f"api.{domain}", domain], "error": None}

    def fake_cc(domain, limit=200, fetch=None, include_subdomains=True):
        calls.append("commoncrawl")
        return {"urls": [f"https://www.{domain}/"], "error": None}

    monkeypatch.setattr("recon.subdomain_aggregate.RateLimiter", FakeLimiter)
    monkeypatch.setattr("recon.crtsh_enum.crtsh_enum", fake_crtsh)
    monkeypatch.setattr("recon.commoncrawl_urls.harvest_commoncrawl", fake_cc)

    store = StateStore(db_path=tmp_path / "state.db")
    sources = ["crtsh", "commoncrawl"]

    first = subdomain_aggregate.aggregate_subdomains(
        "example.com",
        sources=sources,
        rate=5.0,
        checkpoint_id="agg-1",
        store=store,
        async_mode=True,
        concurrency=2,
    )
    assert first["count"] == 3
    assert sorted(first["subdomains"]) == ["api.example.com", "example.com", "www.example.com"]
    assert first["resumed"] is False
    assert sorted(calls) == ["commoncrawl", "crtsh"]
    assert len(waits) == 2

    second = subdomain_aggregate.aggregate_subdomains(
        "example.com",
        sources=sources,
        rate=5.0,
        checkpoint_id="agg-1",
        store=store,
        async_mode=True,
        concurrency=2,
    )
    assert second["count"] == 3
    assert sorted(second["subdomains"]) == ["api.example.com", "example.com", "www.example.com"]
    assert second["resumed"] is True
    assert sorted(calls) == ["commoncrawl", "crtsh"]  # no new source calls
    assert len(waits) == 2  # no new rate-limit waits

    run = store.load_run("agg-1")
    assert run["status"] == "done"
