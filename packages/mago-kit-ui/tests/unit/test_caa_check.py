"""
Module: packages/mago-kit-ui/tests/unit/test_caa_check.py

Repository documentation for the Open MAGO Kit codebase.
"""

from types import SimpleNamespace

from recon.caa_check import check_caa


def test_caa_missing():
    res = check_caa("example.com", resolver=lambda n, r, t: SimpleNamespace(records=[]))
    assert res["has_caa"] is False
    assert any("Missing CAA" in f["title"] for f in res["findings"])


def test_caa_present_no_issuewild():
    res = check_caa("example.com", resolver=lambda n, r, t: SimpleNamespace(records=[{"value": '0 issue "letsencrypt.org"'}]))
    assert res["has_caa"] is True
    assert any("issuewild" in f["title"] for f in res["findings"])

from core.store import StateStore
from recon.caa_check import check_caa_many


def test_caa_check_many_checkpoint_resume(tmp_path):
    calls = []

    def resolver(name, rdtype="CAA", timeout=8.0):
        calls.append((name, rdtype))
        if name == "example.com":
            return SimpleNamespace(records=[{"value": '0 issue "letsencrypt.org"'}])
        return SimpleNamespace(records=[])

    store = StateStore(db_path=tmp_path / "state.db")
    targets = ["example.com", "example.org", "example.net"]
    first = check_caa_many(targets, resolver=resolver, checkpoint_id="caa-1", store=store, async_mode=True)
    assert first["count"] == 3
    assert first["has_caa_count"] == 1
    assert first["resumed"] is False
    assert len(calls) == 3

    second = check_caa_many(targets, resolver=resolver, checkpoint_id="caa-1", store=store, async_mode=True)
    assert second["count"] == 3
    assert second["has_caa_count"] == 1
    assert second["resumed"] is True
    assert len(calls) == 3
