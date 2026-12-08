"""
Module: packages/mago-kit-ui/tests/unit/test_tls_certs.py

Repository documentation for the Open MAGO Kit codebase.
"""

from __future__ import annotations

import subprocess
from pathlib import Path

from web.tls.certs import parse_pem_cert, validate_hostname


def _make_cert(tmp_path: Path, cn: str = "example.com", sans: list[str] | None = None, days: int = 30) -> str:
    sans = sans or ["DNS:example.com", "DNS:www.example.com"]
    cfg = tmp_path / "openssl.cnf"
    cfg.write_text(
        "[req]\n"
        "distinguished_name=req_dn\n"
        "x509_extensions=v3\n"
        "prompt=no\n"
        "[req_dn]\n"
        f"CN={cn}\n"
        "[v3]\n"
        f"subjectAltName={','.join(sans)}\n",
        encoding="utf-8",
    )
    key = tmp_path / "k.key"
    crt = tmp_path / "c.crt"
    subprocess.run(["openssl", "req", "-x509", "-newkey", "rsa:2048", "-keyout", str(key), "-out", str(crt), "-days", str(days), "-nodes", "-config", str(cfg)], check=True, capture_output=True, text=True)
    return crt.read_text(encoding="utf-8")


def test_parse_pem_cert_extracts_fields(tmp_path: Path):
    pem = _make_cert(tmp_path)
    info = parse_pem_cert(pem)
    assert info.subject_cn == "example.com"
    assert "example.com" in info.sans
    assert "www.example.com" in info.sans
    assert info.not_after is not None
    assert info.not_before is not None
    assert info.fingerprint_sha256
    assert info.serial


def test_validate_hostname_matches_san_and_cn(tmp_path: Path):
    pem = _make_cert(tmp_path, cn="example.com", sans=["DNS:example.com", "DNS:*.example.org"])
    info = parse_pem_cert(pem)
    assert validate_hostname(info, "example.com").ok
    assert not validate_hostname(info, "www.example.com").ok  # not in SAN
    assert validate_hostname(info, "api.example.org").ok
    assert not validate_hostname(info, "evil.com").ok
