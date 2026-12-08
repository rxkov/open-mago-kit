"""Tests for src/web/fuzzing/sqlmap_wrapper.py — Tor-aware sqlmap wrapper (T1190)."""

from __future__ import annotations

import json

import pytest

from web.fuzzing import sqlmap_wrapper as s


def test_parse_args_requires_target():
    with pytest.raises(SystemExit):
        s.parse_args([])


def test_command_for_includes_level_risk_batch():
    cmd = s.command_for("http://x/", False, 3, 2)
    assert "--level=3" in cmd
    assert "--risk=2" in cmd
    assert "--batch" in cmd
    assert "--tor" not in cmd


def test_command_for_tor():
    cmd = s.command_for("http://x/", True, 1, 1)
    assert "--tor" in cmd
    assert "--tor-type=SOCKS5" in cmd


def test_execute_dry_run_and_go(monkeypatch):
    monkeypatch.setattr(s.shutil, "which", lambda b: None)
    dry = s.execute("http://x/", False, 1, 1, go=False)
    assert "dry-run" in dry["note"]
    ready = s.execute("http://x/", False, 1, 1, go=True)
    assert "note" not in ready


def test_main_emits_json(monkeypatch, capsys):
    monkeypatch.setattr(s.shutil, "which", lambda b: None)
    rc = s.main(["--target", "http://x/", "--json"])
    assert rc == 0
    out = json.loads(capsys.readouterr().out)
    assert out["tool"] == "sqlmap-wrapper"
