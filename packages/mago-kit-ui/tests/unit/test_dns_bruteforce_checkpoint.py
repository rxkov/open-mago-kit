"""
Module: packages/mago-kit-ui/tests/unit/test_dns_bruteforce_checkpoint.py

Repository documentation for the Open MAGO Kit codebase.
"""

from __future__ import annotations

from core.store import StateStore
from recon import dns_bruteforce


class _FakeResult:
    def __init__(self, records):
        self.records = records
        self.error = None


def test_bruteforce_resumes_from_checkpoint(monkeypatch, tmp_path):
    calls: list[str] = []

    def fake_detect(domain, timeout=5.0):
        return {"wildcard": False, "ips": []}

    def fake_resolve(host, rdtype="A", timeout=5.0):
        calls.append(f"{rdtype}:{host}")
        if rdtype == "A" and host == "www.example.com":
            return _FakeResult([{"value": "1.2.3.4"}])
        return _FakeResult([])

    monkeypatch.setattr(dns_bruteforce, "detect_wildcard", fake_detect)
    monkeypatch.setattr("core.dns.resolver.resolve", fake_resolve)

    store = StateStore(db_path=tmp_path / "state.db")
    words = ["www", "api", "dev"]

    first = dns_bruteforce.bruteforce(
        "example.com",
        words=words,
        checkpoint_id="run-1",
        store=store,
    )
    assert first["count"] == 1
    assert first["completed_words"] == 3
    assert first["resumed"] is False
    first_call_count = len(calls)

    second = dns_bruteforce.bruteforce(
        "example.com",
        words=words,
        checkpoint_id="run-1",
        store=store,
    )
    assert second["count"] == 1
    assert second["completed_words"] == 3
    assert second["resumed"] is True
    # No new DNS resolutions should happen on resume.
    assert len(calls) == first_call_count

    run = store.load_run("run-1")
    assert run["status"] == "done"
    saved = store.get("run-1", "dns_bruteforce")
    assert saved["domain"] == "example.com"
    assert sorted(saved["completed_words"]) == ["api", "dev", "www"]
