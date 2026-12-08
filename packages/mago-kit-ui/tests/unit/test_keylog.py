#!/usr/bin/env python3
"""Tests for src/defense/keylog.py — userland keylogger (T1056 / T1056.001)."""

from __future__ import annotations

import pytest

from defense import keylog


def test_parse_args_requires_target():
    with pytest.raises(SystemExit):
        keylog.parse_args([])


def test_parse_args_defaults_to_dry_run():
    ns = keylog.parse_args(["--target", "example.com"])
    assert ns.target == "example.com"
    assert ns.go is False
    assert ns.json is False


def test_command_for_contains_target_and_tool():
    cmd = keylog.command_for("example.com")
    assert "example.com" in cmd
    assert "keylog" in cmd.lower() or "python3" in cmd


def test_execute_dry_run_returns_command_without_network():
    result = keylog.execute("example.com", go=False)
    assert result["go"] is False
    assert result["target"] == "example.com"
    assert "command" in result


def test_execute_go_returns_command():
    result = keylog.execute("example.com", go=True)
    assert result["go"] is True
    assert "command" in result


def test_main_dry_run_prints_json(capsys):
    rc = keylog.main(["--target", "example.com", "--json"])
    assert rc == 0
    out = capsys.readouterr().out
    assert '"target"' in out
