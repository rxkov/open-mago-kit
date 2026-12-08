"""
tls_probe_core — passive TLS certificate and cipher analysis.
Compatibility wrapper over web.tls.
"""

from __future__ import annotations

from datetime import UTC, datetime

from web.tls.certs import parse_pem_cert
from web.tls.probe import evaluate_tls, fetch_tls


def fetch_cert(host: str, port: int = 443) -> dict | None:
    return fetch_tls(host, port)


def parse_cert(conn: dict) -> dict:
    cert_dict = conn.get("cert") or conn.get("cert_dict") or {}
    pem = conn.get("cert_pem")
    info = parse_pem_cert(pem) if pem else None
    subject = dict(x[0] for x in cert_dict.get("subject", []))
    issuer = dict(x[0] for x in cert_dict.get("issuer", []))
    san = [v for k, v in cert_dict.get("subjectAltName", []) if k == "DNS"]
    not_before = cert_dict.get("notBefore", "")
    not_after = cert_dict.get("notAfter", "")

    def _parse_ts(s: str) -> str | None:
        if not s:
            return None
        for fmt in ("%b %d %H:%M:%S %Y %Z",):
            try:
                return datetime.strptime(s, fmt).replace(tzinfo=UTC).isoformat()
            except Exception:
                pass
        return s

    return {
        "cn": (info.subject_cn if info else None) or subject.get("commonName"),
        "san": info.sans if info and info.sans else san,
        "issuer": (info.issuer_name if info else None) or issuer.get("organizationName") or issuer.get("commonName"),
        "valid_from": (info.not_before.isoformat() if info and info.not_before else _parse_ts(not_before)),
        "valid_until": (info.not_after.isoformat() if info and info.not_after else _parse_ts(not_after)),
        "protocol": conn.get("protocol") or conn.get("version") or "",
        "cipher": (conn.get("cipher") or (None,))[0] if isinstance(conn.get("cipher"), tuple) else conn.get("cipher"),
    }


def score(cert_data: dict) -> tuple[int, list[str]]:
    # Minimal compat scoring using new evaluator where possible
    from web.tls.models import CertInfo
    info = CertInfo(
        subject={"commonName": cert_data.get("cn")} if cert_data.get("cn") else {},
        issuer={"organizationName": cert_data.get("issuer")} if cert_data.get("issuer") else {},
        sans=list(cert_data.get("san") or []),
    )
    vu = cert_data.get("valid_until")
    if vu:
        import contextlib
        with contextlib.suppress(Exception):
            info.not_after = datetime.fromisoformat(str(vu).replace("Z", "+00:00"))
    result = evaluate_tls(host=cert_data.get("cn") or "localhost", port=443, cert_info=info, protocol=cert_data.get("protocol"), cipher=(cert_data.get("cipher"), "", 0) if cert_data.get("cipher") else None)
    flags = []
    for f in result.findings:
        if f.code == "tls_1_3":
            flags.append("tls_1_3")
        elif f.code == "tls_1_2":
            flags.append("tls_1_2")
        elif f.code == "weak_protocol":
            flags.append("tls_weak_protocol")
        elif f.code == "cert_expired":
            flags.append("cert_expired")
        elif f.code == "cert_expiring_soon":
            flags.append("cert_expires_soon")
    if cert_data.get("san"):
        flags.append("san_present")
    # preserve legacy base behavior
    legacy = result.score
    return legacy, flags


def build_findings(result_flags: list[str], cert_data: dict) -> list[dict]:
    findings = []
    if "tls_weak_protocol" in result_flags:
        findings.append({"id": "TLS-WEAK-PROTOCOL", "type": "tls_weak_protocol", "title": "Weak TLS protocol in use", "description": f"Server is using {cert_data.get('protocol', 'unknown')} instead of TLSv1.2+.", "severity": "MEDIUM", "remediation": "Disable TLS 1.0 and TLS 1.1. Require TLSv1.2 at minimum."})
    if "cert_expired" in result_flags:
        findings.append({"id": "TLS-CERT-EXPIRED", "type": "cert_expired", "title": "TLS certificate expired", "description": f"Certificate expired on {cert_data.get('valid_until')}.", "severity": "HIGH", "remediation": "Renew the TLS certificate immediately."})
    if "cert_expires_soon" in result_flags:
        findings.append({"id": "TLS-CERT-EXPIRES-SOON", "type": "cert_expires_soon", "title": "TLS certificate expires soon", "description": f"Certificate expires {cert_data.get('valid_until')}.", "severity": "LOW", "remediation": "Renew the TLS certificate before expiry."})
    return findings
