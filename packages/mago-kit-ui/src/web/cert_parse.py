"""Certificate parser tool (PEM file or live host) - native."""
from __future__ import annotations

import ssl
from pathlib import Path
from typing import Any

from core.contracts import ToolBase, ToolMeta, ToolResult
from web.tls.certs import parse_pem_cert


def parse_pem_file(path: str) -> dict[str, Any]:
    pem = Path(path).expanduser().read_text(encoding="utf-8", errors="replace")
    cert = parse_pem_cert(pem)
    return _cert_to_dict(cert, source=str(path))


def fetch_live_cert(host: str, port: int = 443, timeout: float = 5.0) -> dict[str, Any]:
    ctx = ssl.create_default_context()
    with socket_create_connection(host, port, timeout) as sock, ctx.wrap_socket(sock, server_hostname=host) as ssock:
        der = ssock.getpeercert(binary_form=True)
        pem = ssl.DER_cert_to_PEM_cert(der)
    cert = parse_pem_cert(pem)
    data = _cert_to_dict(cert, source=f"{host}:{port}")
    data["live"] = True
    return data


def socket_create_connection(host: str, port: int, timeout: float):
    import socket

    return socket.create_connection((host, port), timeout=timeout)


def _cert_to_dict(cert: Any, source: str) -> dict[str, Any]:
    return {
        "source": source,
        "subject": cert.subject,
        "issuer": cert.issuer,
        "common_name": cert.subject_cn,
        "issuer_cn": cert.issuer_cn,
        "sans": cert.sans,
        "not_before": cert.not_before.isoformat() if cert.not_before else None,
        "not_after": cert.not_after.isoformat() if cert.not_after else None,
        "expired": cert.expired,
        "days_until_expiry": cert.days_until_expiry,
        "serial": cert.serial,
        "fingerprint_sha256": cert.fingerprint_sha256,
    }


class CertParse(ToolBase):
    def meta(self) -> ToolMeta:
        return ToolMeta(
            name="cert_parse",
            description="Parse TLS certificate from PEM file or live host (subject/issuer/SAN/validity/fingerprint)",
            input_types=["path", "host", "domain"],
            category="web",
            mode="active",
            credit_cost=2,
        )

    def execute(self, target: str, flags: list[str] | None = None) -> ToolResult:
        flags = ToolBase.normalize_flags(flags)
        port = int(next((f.split("=", 1)[1] for f in flags if f.startswith("--port=")), "443"))
        live = "--live" in flags or (":" in target and not Path(target).expanduser().exists())
        try:
            if live and not Path(target).expanduser().exists():
                host = target.split(":", 1)[0] if ":" in target else target
                if ":" in target:
                    with __import__("contextlib").suppress(ValueError):
                        port = int(target.rsplit(":", 1)[1])
                data = fetch_live_cert(host, port=port)
            else:
                data = parse_pem_file(target)
        except Exception as e:
            return ToolResult(score=0, flags=["cert_parse"], data={"error": str(e), "target": target}, error=str(e))
        score = 100 if not data.get("expired") else 20
        return ToolResult(score=score, flags=["cert_parse"], data=data, report={"findings": [data]})


if __name__ == "__main__":  # pragma: no cover
    CertParse().main()
