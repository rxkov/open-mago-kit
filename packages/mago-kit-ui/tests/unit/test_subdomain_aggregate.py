"""
Module: packages/mago-kit-ui/tests/unit/test_subdomain_aggregate.py

Repository documentation for the Open MAGO Kit codebase.
"""

from recon.subdomain_aggregate import aggregate_subdomains


def test_aggregate_subdomains(monkeypatch):
    import recon.commoncrawl_urls as cc
    import recon.crtsh_enum as crt
    import recon.wayback_urls as wb

    monkeypatch.setattr(crt, "crtsh_enum", lambda domain, fetch=None, timeout=20: {"subdomains": ["a.example.com", "www.example.com"], "count": 2})
    monkeypatch.setattr(cc, "harvest_commoncrawl", lambda domain, limit=200, fetch=None, include_subdomains=True: {"urls": ["https://api.example.com/v1", "https://example.com/"]})
    monkeypatch.setattr(wb, "harvest_wayback", lambda domain, limit=200, fetch=None, include_subdomains=True: {"urls": ["https://old.example.com/page"]})

    res = aggregate_subdomains("example.com")
    assert res["count"] == 5
    assert "example.com" in res["subdomains"]
    assert "a.example.com" in res["subdomains"]
    assert "api.example.com" in res["subdomains"]
    assert "old.example.com" in res["subdomains"]
    assert "www.example.com" in res["subdomains"]
    assert res["by_source"]["crtsh"]["count"] == 2
