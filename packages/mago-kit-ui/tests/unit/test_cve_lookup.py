"""
Module: packages/mago-kit-ui/tests/unit/test_cve_lookup.py

Repository documentation for the Open MAGO Kit codebase.
"""

from __future__ import annotations

from intel.cve_lookup import extract_cves, lookup_cve


def test_extract_cves_normalizes():
    assert extract_cves("seen CVE-2021-44228 and cve-2021-44228") == ["CVE-2021-44228"]


def test_lookup_cve_uses_injected_fetch():
    def fetch(cve):
        return {"id": cve, "summary": "test", "cvss": 9.8}
    res = lookup_cve("CVE-2021-44228", fetch=fetch)
    assert res["id"] == "CVE-2021-44228"
    assert res["cvss"] == 9.8


def test_fetch_circl_cve_parses(monkeypatch):
    from intel import cve_lookup

    class R:
        status_code = 200
        text = '{"summary": "Log4Shell", "cvss": 10.0, "references": ["https://a"]}'

    class FakeClient:
        def __init__(self, *a, **k):
            pass

        def request_raw(self, method, url, **kwargs):
            return R()

    monkeypatch.setattr(cve_lookup, "HTTPClient", FakeClient)
    res = cve_lookup.fetch_circl_cve("CVE-2021-44228")
    assert res["source"] == "circl"
    assert res["cvss"] == 10.0
    assert "Log4Shell" in res["summary"]
