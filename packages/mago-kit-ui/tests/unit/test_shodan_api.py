"""Tests for src/net/shodan_api.py — standalone Shodan API recon."""

from __future__ import annotations

import json

import pytest

from net import shodan_api as s


def test_build_parser_requires_command():
    with pytest.raises(SystemExit):
        s.build_parser().parse_args([])


def test_api_key_from_env(monkeypatch):
    monkeypatch.setenv("SHODAN_API_KEY", "k")
    args = s.build_parser().parse_args(["host", "1.2.3.4"])
    assert args.api_key == "k"
    assert args.ip == "1.2.3.4"


def test_main_requires_key(monkeypatch):
    monkeypatch.delenv("SHODAN_API_KEY", raising=False)
    with pytest.raises(SystemExit):
        s.main(["host", "1.2.3.4"])


def test_cmd_host_prints_json(monkeypatch, capsys):
    monkeypatch.setattr(s, "_get", lambda key, path, params: {"ip_str": "1.2.3.4"})
    s.cmd_host("k", "1.2.3.4")
    assert json.loads(capsys.readouterr().out)["ip_str"] == "1.2.3.4"


def test_cmd_search_prints_matches(monkeypatch, capsys):
    monkeypatch.setattr(s, "_get", lambda key, path, params: {"matches": [{"port": 80}]})
    s.cmd_search("k", "apache", 1)
    assert json.loads(capsys.readouterr().out)["port"] == 80
