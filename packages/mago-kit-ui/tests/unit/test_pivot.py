#!/usr/bin/env python3
"""Tests for src/net/pivot.py — SSH SOCKS proxy / Protocol Tunneling (T1572)."""

from __future__ import annotations

import pytest

from net import pivot


def test_parse_args_requires_target():
    with pytest.raises(SystemExit):
        pivot.parse_args([])


def test_parse_args_defaults_to_dry_run():
    ns = pivot.parse_args(["--target", "example.com"])
    assert ns.target == "example.com"
    assert ns.go is False


def test_command_for_contains_target_and_ports():
    cmd = pivot.command_for("example.com", listen_port=1080, remote="22")
    assert "example.com" in cmd
    assert "1080" in cmd


def test_execute_dry_run_returns_command_without_network():
    result = pivot.execute("example.com", listen_port=1080, remote="22", go=False)
    assert result["go"] is False
    assert result["target"] == "example.com"
    assert "command" in result


def test_execute_go_returns_command():
    result = pivot.execute("example.com", listen_port=1080, remote="22", go=True)
    assert result["go"] is True
    assert "command" in result


def test_main_dry_run_prints_json(capsys):
    rc = pivot.main(
        ["--target", "example.com", "--listen-port", "1080", "--remote", "22", "--json"]
    )
    assert rc == 0
    out = capsys.readouterr().out
    assert '"target"' in out
