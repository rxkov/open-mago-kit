"""Tests for src/defense/screen.py — screen capture command builder (T1113)."""

from __future__ import annotations

import json

import pytest

from defense import screen


def test_parse_args_requires_target():
    with pytest.raises(SystemExit):
        screen.parse_args([])


def test_available_capture_bin(monkeypatch):
    monkeypatch.setattr(
        screen.shutil, "which", lambda b: "/usr/bin/scrot" if b == "scrot" else None
    )
    assert screen.available_capture_bin() == "scrot"


def test_command_for_uses_available_bin(monkeypatch):
    monkeypatch.setattr(
        screen.shutil, "which", lambda b: "/usr/bin/scrot" if b == "scrot" else None
    )
    cmd = screen.command_for("host", "/tmp/out.png")
    assert cmd.startswith("scrot ")
    assert "/tmp/out.png" in cmd


def test_command_for_without_binary(monkeypatch):
    monkeypatch.setattr(screen.shutil, "which", lambda b: None)
    monkeypatch.setattr(screen.os.path, "exists", lambda p: False)
    assert "no screen-capture binary" in screen.command_for("host", "/tmp/out.png")


def test_execute_dry_run_and_go(monkeypatch):
    monkeypatch.setattr(screen, "available_capture_bin", lambda: "scrot")
    dry = screen.execute("host", "/tmp/out.png", go=False)
    assert "dry-run" in dry["note"]
    ready = screen.execute("host", "/tmp/out.png", go=True)
    assert "note" not in ready


def test_main_emits_json(monkeypatch, capsys):
    monkeypatch.setattr(screen, "available_capture_bin", lambda: "scrot")
    rc = screen.main(["--target", "host", "--output", "/tmp/out.png", "--json"])
    assert rc == 0
    out = json.loads(capsys.readouterr().out)
    assert out["tool"] == "screen"
