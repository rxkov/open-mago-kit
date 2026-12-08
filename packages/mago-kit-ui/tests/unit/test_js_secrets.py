"""Tests for src/web/js_secrets.py — secret/endpoint extraction, opsec-safe output."""

from __future__ import annotations

import sys

from web import js_secrets

SAMPLE = '''
const cfg = {
  openai: "sk-proj-abc123def456ghi789jkl0",
  stripe: "pk_live_4eC39HqLyjWDarjtT1zdp7dc",
  endpoint: "/api/v1/charges",
  clientSecret: "clientSecret='sup3rs3cr3tvalue123'",
  normalString: "hello world",
};
fetch("/graphql");
'''


def test_scan_finds_stripe_key_redacted():
    findings = js_secrets.scan_text("pk_live_4eC39HqLyjWDarjtT1zdp7dc", "sample.js")
    hits = [f for f in findings if f["name"] == "stripe_key"]
    assert len(hits) == 1
    assert hits[0]["kind"] == "secret"
    assert hits[0]["redacted"].startswith("pk_live_")
    assert "4eC39HqLyjWDarjtT1zdp7dc" not in hits[0]["redacted"]
    assert len(hits[0]["sha256_16"]) == 16


def test_scan_finds_openai_key():
    findings = js_secrets.scan_text("sk-proj-abc123def456ghi789jkl0", "s.js")
    assert any(f["name"] == "openai_key" for f in findings)


def test_scan_finds_endpoints():
    findings = js_secrets.scan_text(SAMPLE, "sample.js")
    endpoints = {f["value"] for f in findings if f["kind"] == "endpoint"}
    assert any("/api/v1/charges" in e for e in endpoints)
    assert any("graphql" in e for e in endpoints)


def test_scan_ignores_noise_words():
    findings = js_secrets.scan_text('api_key = "undefined"\npassword = "null"', "s.js")
    secrets = [f for f in findings if f["kind"] == "secret"]
    assert secrets == []


def test_scan_local_file(tmp_path):
    f = tmp_path / "bundle.js"
    f.write_text(SAMPLE, encoding="utf-8")
    import io
    import json

    captured: list[str] = []
    old = sys.stdout
    class Cap(io.StringIO):
        def write(self, s):
            captured.append(s)
            return super().write(s)

    sys.stdout = Cap()
    try:
        rc = js_secrets.main([str(f)])
    finally:
        sys.stdout = old
    assert rc == 0
    lines = [json.loads(line) for line in captured if line.strip()]
    assert any(line.get("name") == "stripe_key" for line in lines)
