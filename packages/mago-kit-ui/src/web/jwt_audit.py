"""JWT security audit (jwt_tool-inspired checks, native).

Passive checks by default: alg none/symmetric, missing claims, header risks (kid/jku/x5u),
token structure. Optional weak-secret check with a small built-in list (--try-secrets).
"""
from __future__ import annotations

import base64
import hashlib
import hmac
import json
from typing import Any

from core.contracts import ToolBase, ToolMeta, ToolResult

WEAK_SECRETS = ["", "secret", "password", "admin", "123456", "changeme", "jwt", "token", "test"]


def _b64url_decode(s: str) -> bytes:
    s += "=" * (-len(s) % 4)
    return base64.urlsafe_b64decode(s.encode())


def _b64url_encode(b: bytes) -> str:
    return base64.urlsafe_b64encode(b).rstrip(b"=").decode()


def parse_token(token: str) -> dict[str, Any]:
    parts = token.split(".")
    if len(parts) != 3:
        raise ValueError("JWT must have 3 parts")
    header = json.loads(_b64url_decode(parts[0]).decode("utf-8", errors="replace") or "{}")
    payload = json.loads(_b64url_decode(parts[1]).decode("utf-8", errors="replace") or "{}")
    return {"header": header, "payload": payload, "signature": parts[2], "parts": parts}


def _try_hs_secrets(token: str, secrets: list[str]) -> str | None:
    parts = token.split(".")
    if len(parts) != 3:
        return None
    signing_input = (parts[0] + "." + parts[1]).encode()
    sig = parts[2]
    header = json.loads(_b64url_decode(parts[0]).decode("utf-8", errors="replace") or "{}")
    alg = str(header.get("alg", "")).upper()
    hash_map = {"HS256": hashlib.sha256, "HS384": hashlib.sha384, "HS512": hashlib.sha512}
    h = hash_map.get(alg)
    if not h:
        return None
    for s in secrets:
        mac = hmac.new(s.encode(), signing_input, h).digest()
        if _b64url_encode(mac) == sig:
            return s
    return None


def audit_jwt_token(token: str, try_secrets: bool = False) -> dict[str, Any]:
    findings: list[dict[str, Any]] = []
    try:
        parsed = parse_token(token)
    except Exception as e:
        return {"ok": False, "error": str(e), "findings": [{"severity": "high", "title": "Invalid JWT", "detail": str(e)}]}

    header = parsed["header"]
    payload = parsed["payload"]
    alg = str(header.get("alg", ""))
    alg_u = alg.upper()

    if alg_u in {"NONE", ""}:
        findings.append({"severity": "critical", "title": "alg none/empty", "detail": "Token uses insecure alg none/empty."})
    if alg_u.startswith("HS"):
        findings.append({"severity": "info", "title": "Symmetric algorithm", "detail": f"Token uses {alg_u}; verify key management."})
    if alg_u in {"RS256", "RS384", "RS512"} and "kid" in header:
        findings.append({"severity": "info", "title": "kid header present", "detail": "kid present; ensure server validates kid safely (no path injection/SSRF)." })
    for k in ("jku", "x5u", "crit"):
        if k in header:
            findings.append({"severity": "medium", "title": f"Risky header: {k}", "detail": f"Header contains {k}; verify server-side trust controls."})

    for claim in ("exp", "iat", "nbf"):
        if claim not in payload:
            findings.append({"severity": "low", "title": f"Missing claim: {claim}", "detail": f"JWT payload missing {claim}."})
    if "aud" not in payload:
        findings.append({"severity": "low", "title": "Missing aud", "detail": "JWT payload missing audience claim."})
    if "iss" not in payload:
        findings.append({"severity": "low", "title": "Missing iss", "detail": "JWT payload missing issuer claim."})

    weak_secret = None
    if try_secrets and alg_u.startswith("HS"):
        weak_secret = _try_hs_secrets(token, WEAK_SECRETS)
        if weak_secret is not None:
            findings.append({"severity": "critical", "title": "Weak HMAC secret", "detail": f"Token signature verified with weak secret: {weak_secret!r}"})

    sev_rank = {"critical": 0, "high": 1, "medium": 2, "low": 3, "info": 4}
    findings.sort(key=lambda x: sev_rank.get(x["severity"], 9))
    ok = not any(f["severity"] in {"critical", "high"} for f in findings)
    return {
        "ok": ok,
        "header": header,
        "payload_keys": sorted(payload.keys()),
        "alg": alg,
        "findings": findings,
        "weak_secret_found": weak_secret is not None,
    }


class JwtAudit(ToolBase):
    def meta(self) -> ToolMeta:
        return ToolMeta(
            name="jwt_audit",
            description="Audit JWT tokens for common security issues (jwt_tool-inspired checks)",
            input_types=["token", "string"],
            category="web",
            mode="passive",
            credit_cost=8,
        )

    def execute(self, target: str, flags: list[str] | None = None)-> ToolResult:
        flags = ToolBase.normalize_flags(flags)
        try_secrets = "--try-secrets" in flags
        res = audit_jwt_token(target.strip(), try_secrets=try_secrets)
        score = 100 if res.get("ok") else max(0, 100 - len(res.get("findings", [])) * 10)
        return ToolResult(score=score, flags=["jwt_audit"], data=res, report={"findings": res.get("findings", [])})


if __name__ == "__main__":  # pragma: no cover
    JwtAudit().main()
