"""
Module: packages/mago-kit-ui/tests/unit/test_dkim_check.py

Repository documentation for the Open MAGO Kit codebase.
"""

from types import SimpleNamespace

from recon.dkim_check import check_dkim


def test_dkim_check_found():
    def resolver(name, rdtype="TXT", timeout=8.0):
        if name.startswith("selector1._domainkey."):
            return SimpleNamespace(records=[{"value": "v=DKIM1; k=rsa; p=abc123"}])
        return SimpleNamespace(records=[])

    res = check_dkim("example.com", selectors=["default", "selector1"], resolver=resolver)
    assert res["has_dkim"] is True
    assert res["count"] == 1
    assert res["found"][0]["selector"] == "selector1"


def test_dkim_check_none():
    def resolver(name, rdtype="TXT", timeout=8.0):
        return SimpleNamespace(records=[])

    res = check_dkim("example.com", selectors=["default", "selector1"], resolver=resolver)
    assert res["has_dkim"] is False
    assert res["count"] == 0

from core.store import StateStore


def test_dkim_check_checkpoint_resume(tmp_path):
    calls = []

    def resolver(name, rdtype="TXT", timeout=8.0):
        calls.append(name)
        if name.startswith("selector1._domainkey."):
            return SimpleNamespace(records=[{"value": "v=DKIM1; k=rsa; p=abc123"}])
        return SimpleNamespace(records=[])

    store = StateStore(db_path=tmp_path / "state.db")
    first = check_dkim("example.com", selectors=["default", "selector1", "google"], resolver=resolver, checkpoint_id="dkim-1", store=store, async_mode=True)
    assert first["has_dkim"] is True
    assert first["resumed"] is False
    assert len(calls) == 3

    second = check_dkim("example.com", selectors=["default", "selector1", "google"], resolver=resolver, checkpoint_id="dkim-1", store=store, async_mode=True)
    assert second["has_dkim"] is True
    assert second["resumed"] is True
    assert len(calls) == 3
