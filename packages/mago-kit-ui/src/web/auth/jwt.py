"""
Module: packages/mago-kit-ui/src/web/auth/jwt.py

Repository documentation for the Open MAGO Kit codebase.
"""

from __future__ import annotations

import base64
import json
from dataclasses import dataclass, field
from typing import Any


def _b64url_decode(s: str) -> bytes:
    s += '=' * (-len(s) % 4)
    return base64.urlsafe_b64decode(s.encode())


@dataclass(slots=True)
class ParsedJWT:
    header: dict[str, Any]
    payload: dict[str, Any]
    signature: str
    raw: str


@dataclass(slots=True)
class ValidationResult:
    ok: bool
    errors: list[str] = field(default_factory=list)
    warnings: list[str] = field(default_factory=list)


def parse_jwt(token: str) -> ParsedJWT:
    parts = token.split('.')
    if len(parts) != 3:
        raise ValueError('JWT must have 3 parts')
    header = json.loads(_b64url_decode(parts[0]).decode('utf-8', errors='ignore') or '{}')
    payload = json.loads(_b64url_decode(parts[1]).decode('utf-8', errors='ignore') or '{}')
    return ParsedJWT(header=header, payload=payload, signature=parts[2], raw=token)


def validate_jwt_claims(parsed: ParsedJWT, *, issuer: str | None = None, audience: str | None = None, now: int | None = None, leeway: int = 0) -> ValidationResult:
    errors: list[str] = []
    warnings: list[str] = []
    alg = str(parsed.header.get('alg', '')).lower()
    if alg in {'none', ''}:
        errors.append('alg none/empty is insecure')
    if issuer is not None and parsed.payload.get('iss') != issuer:
        errors.append('iss mismatch')
    if audience is not None:
        aud = parsed.payload.get('aud')
        ok = audience == aud if isinstance(aud, str) else audience in aud if isinstance(aud, list) else False
        if not ok:
            errors.append('aud mismatch')
    if now is not None:
        exp = parsed.payload.get('exp')
        nbf = parsed.payload.get('nbf')
        if exp is not None and int(now) > int(exp) + leeway:
            errors.append('exp expired')
        if nbf is not None and int(now) + leeway < int(nbf):
            errors.append('nbf not yet valid')
    if 'exp' not in parsed.payload:
        warnings.append('missing exp')
    return ValidationResult(ok=not errors, errors=errors, warnings=warnings)


def audit_jwt(token: str, *, now: int | None = None) -> dict[str, Any]:
    findings: list[dict[str, Any]] = []
    try:
        parsed = parse_jwt(token)
    except Exception as e:
        return {"ok": False, "findings": [{"code": "jwt.parse_error", "severity": "high", "detail": str(e)}], "parsed": None}
    alg = str(parsed.header.get("alg", "")).lower()
    if alg in {"none", ""}:
        findings.append({"code": "jwt.alg.none", "severity": "critical", "detail": f"alg={alg!r}"})
    elif alg in {"hs256", "hs384", "hs512"}:
        findings.append({"code": "jwt.alg.symmetric", "severity": "info", "detail": alg})
    v = validate_jwt_claims(parsed, now=now)
    for e in v.errors:
        findings.append({"code": f"jwt.claim.{e.replace(' ', '_')}", "severity": "medium", "detail": e})
    for w in v.warnings:
        findings.append({"code": f"jwt.warn.{w.replace(' ', '_')}", "severity": "low", "detail": w})
    ok = not any(f["severity"] in {"critical", "high"} for f in findings) and v.ok
    return {"ok": ok, "findings": findings, "header": parsed.header, "payload_keys": sorted(parsed.payload.keys())}
