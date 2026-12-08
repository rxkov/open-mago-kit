"""TLS protocol/cipher posture audit (SSLyze-inspired subset, native stdlib ssl)."""
from __future__ import annotations

import socket
import ssl
from collections.abc import Callable
from typing import Any

from core.contracts import ToolBase, ToolMeta, ToolResult

ProbeFn = Callable[[str, int, ssl.SSLContext, float], dict[str, Any]]

VERSIONS: list[tuple[str, Any, Any]] = []
# Build version list dynamically based on available ssl.TLSVersion
for _name, _min, _max in [
    ("TLSv1", getattr(ssl.TLSVersion, "TLSv1", None), getattr(ssl.TLSVersion, "TLSv1", None)),
    ("TLSv1.1", getattr(ssl.TLSVersion, "TLSv1_1", None), getattr(ssl.TLSVersion, "TLSv1_1", None)),
    ("TLSv1.2", getattr(ssl.TLSVersion, "TLSv1_2", None), getattr(ssl.TLSVersion, "TLSv1_2", None)),
    ("TLSv1.3", getattr(ssl.TLSVersion, "TLSv1_3", None), getattr(ssl.TLSVersion, "TLSv1_3", None)),
]:
    if _min is not None and _max is not None:
        VERSIONS.append((_name, _min, _max))


def _default_probe(host: str, port: int, ctx: ssl.SSLContext, timeout: float) -> dict[str, Any]:
    try:
        with socket.create_connection((host, port), timeout=timeout) as sock, ctx.wrap_socket(sock, server_hostname=host) as ssock:
            cipher = ssock.cipher()
            return {
                "accepted": True,
                "protocol": ssock.version(),
                "cipher": cipher[0] if cipher else None,
                "bits": cipher[2] if cipher and len(cipher) > 2 else None,
            }
    except Exception as e:
        return {"accepted": False, "error": e.__class__.__name__, "detail": str(e)[:200]}


def audit_ssl(host: str, port: int = 443, timeout: float = 5.0, probe: ProbeFn | None = None) -> dict[str, Any]:
    probe = probe or _default_probe
    results = []
    findings = []
    for name, vmin, vmax in VERSIONS:
        try:
            ctx = ssl.SSLContext(ssl.PROTOCOL_TLS_CLIENT)
            ctx.check_hostname = False
            ctx.verify_mode = ssl.CERT_NONE
            ctx.minimum_version = vmin
            ctx.maximum_version = vmax
            r = probe(host, port, ctx, timeout)
        except Exception as e:
            r = {"accepted": False, "error": e.__class__.__name__, "detail": str(e)[:200]}
        r["version"] = name
        results.append(r)
        if r.get("accepted") and name in {"TLSv1", "TLSv1.1"}:
            findings.append({"severity": "high", "title": f"Weak protocol accepted: {name}", "detail": f"Server accepted {name}"})
    accepted = [r["version"] for r in results if r.get("accepted")]
    if "TLSv1.3" in accepted:
        findings.append({"severity": "info", "title": "TLS 1.3 supported", "detail": "Modern TLS 1.3 is accepted"})
    if not any(v in accepted for v in ("TLSv1.2", "TLSv1.3")):
        findings.append({"severity": "high", "title": "No modern TLS", "detail": "Neither TLS 1.2 nor TLS 1.3 accepted"})
    return {"host": host, "port": port, "protocols": results, "accepted": accepted, "findings": findings}


class SSLAudit(ToolBase):
    def meta(self) -> ToolMeta:
        return ToolMeta(
            name="ssl_audit",
            description="Audit TLS protocol versions/cipher posture (SSLyze-inspired subset, stdlib)",
            input_types=["domain", "host", "url"],
            category="analysis",
            mode="active",
            credit_cost=15,
        )

    def execute(self, target: str, flags: list[str] | None = None)-> ToolResult:
        import re

        host = re.sub(r"^https?://", "", target).split("/")[0].split(":")[0]
        port = 443
        if ":" in target.split("/")[-1] and target.split(":")[-1].isdigit():
            port = int(target.split(":")[-1])
        res = audit_ssl(host, port=port)
        score = 100
        for f in res["findings"]:
            if f["severity"] == "high":
                score -= 30
            elif f["severity"] == "medium":
                score -= 15
        score = max(0, min(100, score))
        return ToolResult(score=score, flags=["ssl_audit"], data=res, report={"findings": res["findings"]})


if __name__ == "__main__":  # pragma: no cover
    SSLAudit().main()
