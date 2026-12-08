"""
Module: packages/mago-kit-ui/src/web/tls/certs.py

Repository documentation for the Open MAGO Kit codebase.
"""

from __future__ import annotations

import hashlib
import re
import ssl
from datetime import UTC, datetime

from .models import CertInfo, HostnameValidation


def _parse_asn1_time(value: str | None) -> datetime | None:
    if not value:
        return None
    for fmt in ("%b %d %H:%M:%S %Y %Z", "%Y%m%d%H%M%SZ", "%y%m%d%H%M%SZ"):
        try:
            dt = datetime.strptime(value, fmt)
            return dt.replace(tzinfo=UTC)
        except Exception:
            pass
    return None


def _name_to_dict(name) -> dict[str, str]:
    out: dict[str, str] = {}
    if isinstance(name, dict):
        return {str(k): str(v) for k, v in name.items()}
    for rdn in name or []:
        for attr in rdn:
            if isinstance(attr, (tuple, list)) and len(attr) == 2:
                out[str(attr[0])] = str(attr[1])
    return out


def parse_pem_cert(pem: str) -> CertInfo:
    info = CertInfo(raw_pem=pem)
    decoded = None
    if pem and "BEGIN CERTIFICATE" in pem:
        try:
            import os
            import tempfile
            with tempfile.NamedTemporaryFile("w", suffix=".pem", delete=False) as tf:
                tf.write(pem)
                name = tf.name
            try:
                decoded = ssl._ssl._test_decode_cert(name)
            finally:
                os.unlink(name)
        except Exception:
            decoded = None
    if decoded:
        info.subject = _name_to_dict(decoded.get("subject"))
        info.issuer = _name_to_dict(decoded.get("issuer"))
        info.sans = [v for k, v in decoded.get("subjectAltName", []) if k in ("DNS", "IP Address")]
        info.not_before = _parse_asn1_time(decoded.get("notBefore"))
        info.not_after = _parse_asn1_time(decoded.get("notAfter"))
        serial = decoded.get("serialNumber")
        info.serial = str(serial) if serial is not None else None
    # fingerprint from PEM DER body
    m = re.search(r"-----BEGIN CERTIFICATE-----\s*(.+?)\s*-----END CERTIFICATE-----", pem, re.S)
    if m:
        import base64
        der = base64.b64decode(m.group(1))
        info.fingerprint_sha256 = hashlib.sha256(der).hexdigest()
    return info


def validate_hostname(cert: CertInfo, hostname: str) -> HostnameValidation:
    host = hostname.lower().strip().rstrip('.')
    candidates = [s.lower() for s in cert.sans]
    if not candidates and cert.subject_cn:
        candidates = [cert.subject_cn.lower()]
    for cand in candidates:
        if cand.startswith('*.'):
            suffix = cand[1:]  # .example.org
            if host.endswith(suffix) and host.count('.') == cand.count('.'):
                return HostnameValidation(True, f"matched wildcard {cand}")
        elif host == cand:
            return HostnameValidation(True, f"matched {cand}")
    return HostnameValidation(False, f"hostname {hostname} not in SAN/CN")
