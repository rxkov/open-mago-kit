"""
Module: packages/mago-kit-ui/src/web/tls/probe.py

Repository documentation for the Open MAGO Kit codebase.
"""

from __future__ import annotations

import socket
import ssl
from datetime import UTC, datetime

from .certs import parse_pem_cert, validate_hostname
from .models import CertInfo, TlsFinding, TlsProbeResult

WEAK_PROTOCOLS = {"SSLv2", "SSLv3", "TLSv1", "TLSv1.0", "TLSv1.1"}


def evaluate_tls(*, host: str, port: int, cert_info: CertInfo | None, protocol: str | None, cipher: tuple | None, now: datetime | None = None) -> TlsProbeResult:
    now = now or datetime.now(UTC)
    findings: list[TlsFinding] = []
    score = 20
    cipher_name = cipher[0] if cipher else None

    if protocol:
        if protocol in WEAK_PROTOCOLS:
            findings.append(TlsFinding("weak_protocol", "high", "Weak TLS protocol", f"Negotiated {protocol}"))
            score -= 20
        elif protocol == "TLSv1.2":
            findings.append(TlsFinding("tls_1_2", "info", "TLS 1.2 negotiated", "Acceptable but prefer TLS 1.3"))
            score += 20
        elif protocol == "TLSv1.3":
            findings.append(TlsFinding("tls_1_3", "info", "TLS 1.3 negotiated", "Modern protocol"))
            score += 35

    if cert_info and cert_info.not_after:
        if cert_info.not_after < now:
            findings.append(TlsFinding("cert_expired", "critical", "Certificate expired", cert_info.not_after.isoformat()))
            score -= 40
        elif (cert_info.not_after - now).days < 30:
            findings.append(TlsFinding("cert_expiring_soon", "medium", "Certificate expiring soon", cert_info.not_after.isoformat()))
            score -= 5
        else:
            score += 10

    if cert_info:
        hv = validate_hostname(cert_info, host)
        if not hv.ok:
            findings.append(TlsFinding("hostname_mismatch", "high", "Hostname mismatch", hv.reason))
            score -= 30
        if cert_info.sans:
            score += 5

    if cipher_name and any(w in cipher_name.upper() for w in ("RC4", "3DES", "NULL", "EXPORT", "MD5")):
        findings.append(TlsFinding("weak_cipher", "high", "Weak cipher", cipher_name))
        score -= 20

    score = max(0, min(100, score))
    return TlsProbeResult(host=host, port=port, protocol=protocol, cipher=cipher_name, cert=cert_info, score=score, findings=findings)


def fetch_tls(host: str, port: int = 443, timeout: float = 10.0) -> dict | None:
    ctx = ssl.create_default_context()
    ctx.check_hostname = False
    ctx.verify_mode = ssl.CERT_NONE
    try:
        with socket.create_connection((host, port), timeout=timeout) as sock, ctx.wrap_socket(sock, server_hostname=host) as ssock:
            der = ssock.getpeercert(binary_form=True)
            pem = ssl.DER_cert_to_PEM_cert(der) if der else None
            return {
                "cert_pem": pem,
                "cert_dict": ssock.getpeercert(),
                "cipher": ssock.cipher(),
                "protocol": ssock.version(),
            }
    except Exception:
        return None


def probe(host: str, port: int = 443, timeout: float = 10.0) -> TlsProbeResult:
    fetched = fetch_tls(host, port, timeout=timeout)
    if not fetched:
        return TlsProbeResult(host=host, port=port, protocol=None, cipher=None, cert=None, score=0, findings=[TlsFinding("connection_failed", "high", "TLS connection failed", f"{host}:{port}")])
    cert_info = parse_pem_cert(fetched.get("cert_pem") or "") if fetched.get("cert_pem") else None
    return evaluate_tls(host=host, port=port, cert_info=cert_info, protocol=fetched.get("protocol"), cipher=fetched.get("cipher"))
