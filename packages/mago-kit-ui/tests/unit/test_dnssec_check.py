"""
Module: packages/mago-kit-ui/tests/unit/test_dnssec_check.py

Repository documentation for the Open MAGO Kit codebase.
"""

from types import SimpleNamespace

from recon.dnssec_check import check_dnssec


def test_dnssec_present():
    def resolver(name, rdtype="DNSKEY", timeout=8.0):
        if rdtype == "DNSKEY":
            return SimpleNamespace(records=[{"value": "257 3 13 ..."}])
        return SimpleNamespace(records=[])
    res = check_dnssec("example.com", resolver=resolver)
    assert res["has_dnssec"] is True
    assert res["dnskey_count"] == 1


def test_dnssec_missing():
    res = check_dnssec("example.com", resolver=lambda n, r, t: SimpleNamespace(records=[]))
    assert res["has_dnssec"] is False
    assert any("DNSSEC not detected" in f["title"] for f in res["findings"])

from core.store import StateStore
from recon.dnssec_check import check_dnssec_many


def test_dnssec_check_many_checkpoint_resume(tmp_path):
    calls = []

    def resolver(name, rdtype="DNSKEY", timeout=8.0):
        calls.append((name, rdtype))
        if name == "example.com" and rdtype == "DNSKEY":
            return SimpleNamespace(records=[{"value": "257 3 13 ..."}])
        return SimpleNamespace(records=[])

    store = StateStore(db_path=tmp_path / "state.db")
    targets = ["example.com", "example.org"]
    first = check_dnssec_many(targets, resolver=resolver, checkpoint_id="dnssec-1", store=store, async_mode=True)
    assert first["count"] == 2
    assert first["dnssec_count"] == 1
    assert first["resumed"] is False
    # 2 targets * 2 record types (DNSKEY, DS)
    assert len(calls) == 4

    second = check_dnssec_many(targets, resolver=resolver, checkpoint_id="dnssec-1", store=store, async_mode=True)
    assert second["count"] == 2
    assert second["dnssec_count"] == 1
    assert second["resumed"] is True
    assert len(calls) == 4
