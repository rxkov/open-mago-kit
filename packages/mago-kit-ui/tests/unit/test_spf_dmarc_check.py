"""
Module: packages/mago-kit-ui/tests/unit/test_spf_dmarc_check.py

Repository documentation for the Open MAGO Kit codebase.
"""

from types import SimpleNamespace

from recon.spf_dmarc_check import check_spf_dmarc


def test_spf_dmarc_missing():
    def resolver(name, rdtype="TXT", timeout=8.0):
        return SimpleNamespace(records=[])
    res = check_spf_dmarc("example.com", resolver=resolver)
    assert res["has_spf"] is False
    assert res["has_dmarc"] is False
    titles = [f["title"] for f in res["findings"]]
    assert "Missing SPF" in titles
    assert "Missing DMARC" in titles


def test_spf_dmarc_weak():
    def resolver(name, rdtype="TXT", timeout=8.0):
        if name == "example.com":
            return SimpleNamespace(records=[{"value": "v=spf1 include:_spf.google.com ~all"}])
        if name == "_dmarc.example.com":
            return SimpleNamespace(records=[{"value": "v=DMARC1; p=none; rua=mailto:a@b.com"}])
        return SimpleNamespace(records=[])
    res = check_spf_dmarc("example.com", resolver=resolver)
    titles = [f["title"] for f in res["findings"]]
    assert "SPF softfail (~all)" in titles
    assert "DMARC monitor-only (p=none)" in titles
