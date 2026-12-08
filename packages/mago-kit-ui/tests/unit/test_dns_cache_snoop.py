"""
Module: packages/mago-kit-ui/tests/unit/test_dns_cache_snoop.py

Repository documentation for the Open MAGO Kit codebase.
"""

from recon.dns_cache_snoop import dns_cache_snoop


def test_dns_cache_snoop_hit():
    def q(resolver, name, rdtype="A", timeout=4.0):
        if name == "www.google.com":
            return {"ok": True, "answers": ["142.250.1.1"], "ra": True, "aa": False, "rcode": 0}
        return {"ok": True, "answers": [], "ra": True, "aa": False, "rcode": 0}

    res = dns_cache_snoop("8.8.8.8", names=["www.google.com", "www.example.com"], query=q)
    assert res["cached_count"] == 1
    assert res["count"] == 2
    assert res["findings"][0]["name"] == "www.google.com"
