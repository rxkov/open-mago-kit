#!/usr/bin/env python3
"""Tests for src/defense/hashdump.py — credential dumping /proc/PID/mem (T1003)."""

from __future__ import annotations

import pytest

from defense import hashdump


def test_parse_args_requires_target():
    with pytest.raises(SystemExit):
        hashdump.parse_args([])


def test_parse_args_defaults_to_dry_run():
    ns = hashdump.parse_args(["--target", "example.com", "--pid", "1234"])
    assert ns.target == "example.com"
    assert ns.go is False


def test_command_for_contains_target():
    cmd = hashdump.command_for("example.com", pid=1234)
    assert "example.com" in cmd
    assert "1234" in cmd


def test_execute_dry_run_returns_command_without_network():
    result = hashdump.execute("example.com", pid=1234, go=False)
    assert result["go"] is False
    assert result["target"] == "example.com"
    assert "command" in result


def test_execute_go_returns_command():
    result = hashdump.execute("example.com", pid=1234, go=True)
    assert result["go"] is True
    assert "command" in result


def test_main_dry_run_prints_json(capsys):
    rc = hashdump.main(["--target", "example.com", "--pid", "1234", "--json"])
    assert rc == 0
    out = capsys.readouterr().out
    assert '"target"' in out
