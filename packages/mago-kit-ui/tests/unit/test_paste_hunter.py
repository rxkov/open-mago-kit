"""Tests for src/osint/paste_hunter.py — paste credential monitor (T1552)."""

from __future__ import annotations

import json

import pytest

from osint import paste_hunter as p


def test_parse_args_requires_target():
    with pytest.raises(SystemExit):
        p.parse_args([])


def test_queries_for_services():
    queries = p.queries_for("acme.com", "pastebin.com,gist.github.com")
    assert any("pastebin.com" in q and "acme.com" in q for q in queries)
    assert any("gist.github.com" in q for q in queries)


def test_execute_dry_run_and_go():
    assert "dry-run" in p.execute("acme.com", "pastebin.com", go=False)["note"]
    assert "note" not in p.execute("acme.com", "pastebin.com", go=True)


def test_main_emits_json(capsys):
    rc = p.main(["--target", "acme.com", "--services", "pastebin.com", "--json"])
    assert rc == 0
    out = json.loads(capsys.readouterr().out)
    assert out["tool"] == "paste-hunter"
    assert out["queries"]
