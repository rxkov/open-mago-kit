"""
Module: packages/mago-kit-ui/tests/unit/test_cert_parse.py

Repository documentation for the Open MAGO Kit codebase.
"""

from __future__ import annotations

from datetime import UTC, datetime, timedelta
from types import SimpleNamespace

from web import cert_parse


def test_parse_pem_file_returns_structured_dict(monkeypatch, tmp_path):
    pem = "-----BEGIN CERTIFICATE-----\nMIIB\n-----END CERTIFICATE-----\n"
    p = tmp_path / "cert.pem"
    p.write_text(pem)

    fake = SimpleNamespace(
        subject={"CN": "example.com"},
        issuer={"CN": "issuer"},
        subject_cn="example.com",
        issuer_cn="issuer",
        sans=["example.com", "www.example.com"],
        not_before=datetime.now(UTC) - timedelta(days=1),
        not_after=datetime.now(UTC) + timedelta(days=10),
        expired=False,
        days_until_expiry=10,
        serial="123",
        fingerprint_sha256="abc",
    )
    monkeypatch.setattr(cert_parse, "parse_pem_cert", lambda pem_text: fake)

    data = cert_parse.parse_pem_file(str(p))
    assert data["common_name"] == "example.com"
    assert data["sans"] == ["example.com", "www.example.com"]
    assert data["expired"] is False
    assert data["fingerprint_sha256"] == "abc"
