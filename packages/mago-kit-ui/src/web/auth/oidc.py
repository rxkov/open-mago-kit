"""
Module: packages/mago-kit-ui/src/web/auth/oidc.py

Repository documentation for the Open MAGO Kit codebase.
"""

from __future__ import annotations

from dataclasses import dataclass
from urllib.parse import parse_qs, urlparse


@dataclass(slots=True)
class AuditFinding:
    code: str
    severity: str
    title: str
    detail: str


def audit_oidc_config(config: dict) -> list[AuditFinding]:
    findings: list[AuditFinding] = []
    for key in ['issuer', 'authorization_endpoint', 'token_endpoint', 'jwks_uri']:
        val = str(config.get(key, ''))
        if val.startswith('http://'):
            findings.append(AuditFinding('insecure_endpoint', 'high', 'Insecure OIDC endpoint', f'{key} uses http://'))
    rts = set(config.get('response_types_supported') or [])
    if 'token' in rts or 'id_token' in rts:
        findings.append(AuditFinding('implicit_flow_enabled', 'medium', 'Implicit flow enabled', 'response_types_supported includes token/id_token'))
    return findings


def audit_redirect_uri(uri: str, expected_base: str | None = None) -> list[AuditFinding]:
    findings: list[AuditFinding] = []
    p = urlparse(uri)
    q = parse_qs(p.query)
    if any(k.lower() in {'token', 'access_token', 'code', 'id_token'} for k in q):
        findings.append(AuditFinding('redirect_query_sensitive', 'medium', 'Sensitive param in redirect URI', 'Redirect URI contains sensitive query parameter names'))
    if expected_base:
        b = urlparse(expected_base)
        if (p.scheme, p.netloc) != (b.scheme, b.netloc) or not p.path.startswith(b.path):
            findings.append(AuditFinding('open_redirect_risk', 'high', 'Redirect URI outside expected base', f'{uri} not under {expected_base}'))
    if p.scheme == 'http':
        findings.append(AuditFinding('insecure_redirect', 'medium', 'Insecure redirect URI', 'redirect URI uses http://'))
    return findings
