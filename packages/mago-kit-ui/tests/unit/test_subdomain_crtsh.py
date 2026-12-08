"""Tests for src/recon/enum/subdomain_crtsh.py — crt.sh + amass enumeration."""

from __future__ import annotations

import json

import pytest

from recon.enum import subdomain_crtsh as s


def test_build_parser_requires_domain():
    with pytest.raises(SystemExit):
        s.build_parser().parse_args([])


def test_resolve(monkeypatch):
    monkeypatch.setattr(s.socket, "gethostbyname", lambda h: "1.2.3.4")
    assert s._resolve("a.example.com") == "1.2.3.4"


def test_resolve_failure(monkeypatch):
    def boom(_):
        raise OSError

    monkeypatch.setattr(s.socket, "gethostbyname", boom)
    assert s._resolve("a.example.com") is None


def test_amass_missing(monkeypatch):
    monkeypatch.setattr(s, "find_binary", lambda b: None)
    assert s._amass("example.com") == []


def test_cmd_enum_prints_subdomains(monkeypatch, capsys):
    monkeypatch.setattr(
        s,
        "_crt_sh",
        lambda domain: [{"name_value": "a.example.com\n*.b.example.com"}],
    )
    monkeypatch.setattr(s, "_resolve", lambda host: "1.1.1.1")
    s.cmd_enum("example.com", resolve=True, use_amass=False)
    out = capsys.readouterr().out
    names = {json.loads(line)["subdomain"] for line in out.splitlines() if line.strip()}
    assert names == {"a.example.com", "b.example.com"}


def test_main(monkeypatch):
    called = {}
    monkeypatch.setattr(
        s, "cmd_enum", lambda d, r, a: called.update(domain=d, resolve=r, amass=a)
    )
    assert s.main(["example.com", "--resolve"]) == 0
    assert called == {"domain": "example.com", "resolve": True, "amass": False}
