"""Tests for src/recon/asn_pivot.py — company -> BGP -> netblocks (T1590)."""

from __future__ import annotations

import json

import pytest

from recon import asn_pivot


def test_parse_args_requires_target():
    with pytest.raises(SystemExit):
        asn_pivot.parse_args([])


def test_parse_args_defaults_to_dry_run():
    ns = asn_pivot.parse_args(["--target", "example.com"])
    assert ns.target == "example.com"
    assert ns.go is False


def test_queries_for_cymru_and_irr():
    assert asn_pivot.queries_for("AS15169", "cymru") == [
        "whois -h whois.cymru.com ' -v AS15169'"
    ]
    assert asn_pivot.queries_for("AS15169", "irr") == [
        "whois -h whois.radb.net '!gAS15169'"
    ]


def test_queries_for_default_whois():
    queries = asn_pivot.queries_for("example.com", "whois")
    assert any(q.startswith("whois example.com") for q in queries)
    assert any("radb.net" in q for q in queries)


def test_execute_dry_run_has_note():
    result = asn_pivot.execute("example.com", "whois", go=False)
    assert result["go"] is False
    assert result["queries"]
    assert "dry-run" in result["note"]


def test_execute_go_has_no_note():
    result = asn_pivot.execute("example.com", "whois", go=True)
    assert result["go"] is True
    assert "note" not in result


def test_main_emits_json(capsys):
    rc = asn_pivot.main(["--target", "example.com", "--source", "cymru", "--json"])
    assert rc == 0
    out = json.loads(capsys.readouterr().out)
    assert out["tool"] == "asn-pivot"
    assert out["technique"] == "T1590"
