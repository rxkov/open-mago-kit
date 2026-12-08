"""
Module: packages/mago-kit-ui/tests/unit/test_subdomain_registry.py

Repository documentation for the Open MAGO Kit codebase.
"""

from __future__ import annotations

from recon.domain.registry import PassiveSourceRegistry
from recon.domain.sources import SourceResult


class FakeSource:
    name = "fake"
    def collect(self, domain: str):
        return SourceResult(source=self.name, domain=domain, subdomains={"a.example.com", "b.example.com"}, provenance={"request": domain})


class FailSource:
    name = "fail"
    def collect(self, domain: str):
        raise RuntimeError("boom")


def test_registry_aggregates_and_tracks_provenance():
    reg = PassiveSourceRegistry()
    reg.register(FakeSource())
    reg.register(FailSource())
    out = reg.collect("example.com")
    assert out["domain"] == "example.com"
    assert "a.example.com" in out["subdomains"]
    assert out["sources"]["fake"]["count"] == 2
    assert out["sources"]["fail"]["error"]
