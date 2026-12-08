"""
Module: packages/mago-kit-ui/tests/unit/test_tls_probe_compat.py

Repository documentation for the Open MAGO Kit codebase.
"""

from __future__ import annotations

from web.tls_probe_core import build_findings, parse_cert, score


def test_tls_probe_core_compat_shapes():
    conn = {"cert": {"subject": ((("commonName", "example.com"),),), "issuer": ((("organizationName", "Test CA"),),), "subjectAltName": (("DNS", "example.com"),), "notBefore": "May 10 00:00:00 2026 GMT", "notAfter": "Aug 10 00:00:00 2026 GMT"}, "cipher": ("TLS_AES_256_GCM_SHA384", "TLSv1.3", 256), "version": "TLSv1.3"}
    cert_data = parse_cert(conn)
    s, flags = score(cert_data)
    findings = build_findings(flags, cert_data)
    assert cert_data["cn"] == "example.com"
    assert "tls_1_3" in flags
    assert s > 0
    assert isinstance(findings, list)
