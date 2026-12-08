"""T046 [US7] RED: Wayback CDX mining/normalization."""
from __future__ import annotations

from recon.url.wayback_params import mine, normalize_url


def test_normalize_url_placeholders():
    assert normalize_url("https://example.com/a?x=1&y=2", placeholder="FUZZ") == "https://example.com/a?x=FUZZ&y=FUZZ"


def test_mine_dedupes_and_filters_extensions(monkeypatch):
    cdx = "\n".join([
        "https://example.com/page?a=1",
        "https://example.com/page?a=2",
        "https://example.com/static/app.js?ver=1",
        "https://example.com/img.png?a=1",
    ])
    monkeypatch.setattr("recon.url.wayback_params._fetch_cdx", lambda domain, limit=10000: cdx)
    recs = mine("example.com", placeholder="FUZZ")
    urls = [r.normalized for r in recs]
    assert "https://example.com/page?a=FUZZ" in urls
    assert sum(1 for u in urls if u.startswith("https://example.com/page?a=")) == 1
    assert not any(u.endswith(".js?ver=FUZZ") or ".png" in u for u in urls)


def test_mine_ignores_malformed_lines(monkeypatch):
    cdx = "not a url\nhttps://example.com/ok?id=1\n"
    monkeypatch.setattr("recon.url.wayback_params._fetch_cdx", lambda domain, limit=10000: cdx)
    recs = mine("example.com")
    assert any(r.normalized.endswith("id=FUZZ") for r in recs)


def test_mine_respects_limit(monkeypatch):
    cdx = "\n".join([f"https://example.com/p{i}?a={i}" for i in range(50)])
    monkeypatch.setattr("recon.url.wayback_params._fetch_cdx", lambda domain, limit=10000: cdx)
    recs = mine("example.com", limit=5)
    assert len(recs) <= 5


def test_mine_requires_in_scope_domain(monkeypatch):
    cdx = "https://other.com/a?x=1\nhttps://sub.example.com/a?x=1\n"
    monkeypatch.setattr("recon.url.wayback_params._fetch_cdx", lambda domain, limit=10000: cdx)
    recs = mine("example.com")
    assert all("example.com" in r.host for r in recs)
