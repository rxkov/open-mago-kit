"""Tests for src/osint/github_dork.py — GitHub code-search dorking."""

from __future__ import annotations

import json

import pytest

from osint import github_dork as g


def test_build_parser_requires_command():
    with pytest.raises(SystemExit):
        g.build_parser().parse_args([])


def test_token_read_from_env(monkeypatch):
    monkeypatch.setenv("GITHUB_TOKEN", "abc123")
    args = g.build_parser().parse_args(["dork", "api_key"])
    assert args.token == "abc123"
    assert args.query == "api_key"


def test_main_requires_token(monkeypatch):
    monkeypatch.delenv("GITHUB_TOKEN", raising=False)
    with pytest.raises(SystemExit):
        g.main(["dork", "api_key"])


def test_cmd_dork_prints_items(monkeypatch, capsys):
    monkeypatch.setattr(g, "_get", lambda token, path, params: {"items": [{"path": "a.py"}]})
    g.cmd_dork("t", "q", 1)
    out = capsys.readouterr().out
    assert json.loads(out)["path"] == "a.py"


def test_build_dorks_for_target():
    dorks = g.build_dorks('example.com')
    assert any('example.com' in d and 'filename:.env' in d for d in dorks)
    assert len(dorks) >= 3


def test_run_dorks_without_token_generates_plan(monkeypatch):
    monkeypatch.delenv("GITHUB_TOKEN", raising=False)
    res = g.run_dorks('example.com', token=None)
    assert res['executed'] is False
    assert res['error'] == 'missing_token'
    assert len(res['dorks']) >= 3
