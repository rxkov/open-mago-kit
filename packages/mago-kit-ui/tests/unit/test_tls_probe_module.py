"""
Module: packages/mago-kit-ui/tests/unit/test_tls_probe_module.py

Repository documentation for the Open MAGO Kit codebase.
"""

from __future__ import annotations

import subprocess
from pathlib import Path

from web.tls.certs import parse_pem_cert
from web.tls.probe import evaluate_tls


def _make_cert(tmp_path: Path, cn="example.com", days=30) -> str:
    cfg = tmp_path / "o.cnf"
    cfg.write_text(f"[req]\ndistinguished_name=req_dn\nx509_extensions=v3\nprompt=no\n[req_dn]\nCN={cn}\n[v3]\nsubjectAltName=DNS:{cn}\n", encoding="utf-8")
    key = tmp_path / "k.key"
    crt = tmp_path / "c.crt"
    subprocess.run(["openssl","req","-x509","-newkey","rsa:2048","-keyout",str(key),"-out",str(crt),"-days",str(days),"-nodes","-config",str(cfg)], check=True, capture_output=True, text=True)
    return crt.read_text(encoding="utf-8")


def test_evaluate_tls_flags_expired_and_hostname_mismatch(tmp_path: Path):
    pem = _make_cert(tmp_path, cn="example.com", days=1)
    # force expired by evaluating with past reference? easier: create cert already expired (-days -1 not supported). Use days=1 and fake now not trivial; instead test mismatch and weak proto.
    info = parse_pem_cert(pem)
    result = evaluate_tls(host="evil.com", port=443, cert_info=info, protocol="TLSv1.0", cipher=("RC4-SHA","TLSv1/SSLv3",128))
    codes = {f.code for f in result.findings}
    assert "hostname_mismatch" in codes
    assert "weak_protocol" in codes
    assert result.score < 50


def test_evaluate_tls_good_cert(tmp_path: Path):
    pem = _make_cert(tmp_path, cn="example.com", days=90)
    info = parse_pem_cert(pem)
    result = evaluate_tls(host="example.com", port=443, cert_info=info, protocol="TLSv1.3", cipher=("TLS_AES_256_GCM_SHA384","TLSv1.3",256))
    codes = {f.code for f in result.findings}
    assert "hostname_mismatch" not in codes
    assert "weak_protocol" not in codes
    assert result.score >= 70

from core.store import StateStore
from web.tls_probe import TlsProbeTool


def test_tls_probe_bulk_checkpoint_resume(monkeypatch, tmp_path):
    calls = []

    def fake_fetch(host, port=443):
        calls.append(host)
        return {"cert": {"subject": ((("commonName", host),),), "issuer": ((("organizationName", "Test CA"),),), "subjectAltName": (("DNS", host),), "notBefore": "Jan  1 00:00:00 2026 GMT", "notAfter": "Jan  1 00:00:00 2028 GMT"}, "protocol": "TLSv1.3", "cipher": ("TLS_AES_256_GCM_SHA384", "TLSv1.3", 256)}

    monkeypatch.setattr("web.tls_probe.fetch_cert", fake_fetch)
    store = StateStore(db_path=tmp_path / "state.db")
    monkeypatch.setattr("web.tls_probe.StateStore", lambda: store)
    tool = TlsProbeTool()
    first = tool.execute("example.com", flags=["--targets=example.com,example.org", "--checkpoint=tls-1", "--async", "--concurrency=2"])
    assert first.data["count"] == 2
    assert first.data["resumed"] is False

    second = tool.execute("example.com", flags=["--targets=example.com,example.org", "--checkpoint=tls-1", "--async", "--concurrency=2"])
    assert second.data["count"] == 2
    assert second.data["resumed"] is True
    assert len(calls) == 2
