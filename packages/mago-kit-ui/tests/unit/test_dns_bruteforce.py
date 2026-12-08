"""
Module: packages/mago-kit-ui/tests/unit/test_dns_bruteforce.py

Repository documentation for the Open MAGO Kit codebase.
"""

from recon import dns_bruteforce


class FakeRes:
    def __init__(self, records):
        self.records = records

def fake_resolve(name, rdtype="A", timeout=5.0):
    if name.startswith("www.example.com"):
        return FakeRes([{"value": "1.2.3.4"}])
    if name.startswith("api.example.com"):
        return FakeRes([{"value": "1.2.3.5"}])
    # wildcard probes
    if name.count('.') >= 2 and name.endswith('.example.com'):
        # simulate no wildcard for random probes except known
        return FakeRes([])
    return FakeRes([])

def test_bruteforce_finds_subdomains(monkeypatch):
    monkeypatch.setattr("core.dns.resolver.resolve", fake_resolve)
    res = dns_bruteforce.bruteforce("example.com", words=["www", "api", "none"], timeout=1, threads=2)
    hosts = {f["host"] for f in res["found"]}
    assert "www.example.com" in hosts
    assert "api.example.com" in hosts
    assert "none.example.com" not in hosts
