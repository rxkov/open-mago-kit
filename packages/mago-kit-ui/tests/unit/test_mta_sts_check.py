"""
Module: packages/mago-kit-ui/tests/unit/test_mta_sts_check.py

Repository documentation for the Open MAGO Kit codebase.
"""

from types import SimpleNamespace

from recon.mta_sts_check import check_mta_sts


def test_mta_sts_missing():
    res = check_mta_sts("example.com", resolver=lambda n, r, t: SimpleNamespace(records=[]))
    assert res["has_mta_sts"] is False
    assert any("Missing MTA-STS" in f["title"] for f in res["findings"])


def test_mta_sts_present():
    res = check_mta_sts("example.com", resolver=lambda n, r, t: SimpleNamespace(records=[{"value": "v=STSv1; id=20240101T000000;"}]))
    assert res["has_mta_sts"] is True
    assert any("MTA-STS advertised" in f["title"] for f in res["findings"])


def test_mta_sts_invalid():
    res = check_mta_sts("example.com", resolver=lambda n, r, t: SimpleNamespace(records=[{"value": "something-else"}]))
    assert res["has_mta_sts"] is False
    assert any("Invalid MTA-STS" in f["title"] for f in res["findings"])
