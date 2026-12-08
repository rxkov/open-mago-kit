#!/usr/bin/env python3
"""JS bundle secret & endpoint scanner (spy js_analyzer ported, opsec-hardened).

Scans a given URL or local file for API keys, tokens and endpoints embedded in
JavaScript. When the input is HTML, same-origin <script src> URLs are extracted
and scanned (bounded). Emits JSON lines.

Opsec rules:
- matched secrets are NEVER printed in full — only a short prefix + SHA-256
- default timeout 20s, no retries, no recursion beyond one level
- pass programme traffic through `--header` when the target is in scope
"""

from __future__ import annotations

import argparse
import hashlib
import json
import re
from dataclasses import dataclass
from typing import Any
from urllib.parse import urljoin, urlparse

from core.http.client import HTTPClient

TOOL = "js_secrets"
TECHNIQUE = "T1595.002"
TACTIC = "Reconnaissance"

TIMEOUT_S = 20
MAX_SCRIPTS = 30
MAX_BYTES = 4_000_000

SECRET_PATTERNS: dict[str, str] = {
    "aws_access_key": r"AKIA[0-9A-Z]{16}",
    "aws_secret_key": r'(?:aws_secret|secret_key|AWS_SECRET)["\s:=]+([A-Za-z0-9/+=]{40})',
    "google_api_key": r"AIza[0-9A-Za-z\-_]{35}",
    "stripe_key": r"(?:sk|rk|pk)_(?:live|test)_[0-9a-zA-Z]{16,}",
    "anthropic_key": r"sk-ant-[A-Za-z0-9\-_]{16,}",
    "openai_key": r"sk-(?:proj-)?[A-Za-z0-9\-_]{20,}",
    "github_token": r"gh[pousr]_[A-Za-z0-9_]{36,}",
    "gitlab_token": r"glpat-[A-Za-z0-9\-_]{16,}",
    "jwt_token": r"eyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}",
    "private_key": r"-----BEGIN (?:RSA |EC |DSA |OPENSSH )?PRIVATE KEY-----",
    "generic_api_key": r'(?:api[_-]?key|apikey|api_secret)["\s:=]+["\']([A-Za-z0-9_\-]{16,})["\']',
    "oauth_client_secret": r'(?:client_secret|clientSecret|CLIENT_SECRET)["\s:=]+["\']([A-Za-z0-9_\-.]{10,})["\']',
    "mongodb_uri": r"mongodb(?:\+srv)?://[^\s\"'<>]+",
    "postgres_uri": r"postgres(?:ql)?://[^\s\"'<>]+",
    "redis_uri": r"redis://[^\s\"'<>]+",
}

ENDPOINT_PATTERNS: list[str] = [
    r'["\']/(?:api|v[0-9]+|graphql|rest|ws)/[a-zA-Z0-9/_\-{}:.]+["\']',
    r'(?:fetch|axios|get|post|put|delete|patch)\s*\(\s*["\']([^"\']+)["\']',
    r'(?:baseURL|BASE_URL|apiUrl|API_URL)["\s:=]+["\']([^"\']+)["\']',
    r'(?:endpoint|ENDPOINT)["\s:=]+["\']([^"\']+)["\']',
]


def _digest(value: str) -> str:
    return hashlib.sha256(value.encode("utf-8", "replace")).hexdigest()[:16]


def _redact(value: str) -> str:
    v = value.strip()
    if len(v) <= 12:
        return v[:4] + "…" + _digest(v)
    return f"{v[:8]}…{v[-2:]} sha256:{_digest(v)}"



@dataclass
class JSFinding:
    kind: str
    value: str
    source: str
    context: str | None = None
    line: int | None = None
    confidence: float = 0.8
    rule: str = ""
    tags: list[str] | None = None


def _context(content: str, start: int, end: int, max_len: int = 160) -> str:
    lo = max(0, start - 40)
    hi = min(len(content), end + 40)
    ctx = content[lo:hi].replace("\n", " ")
    if len(ctx) > max_len:
        ctx = ctx[:max_len]
    return ctx


def extract(content: str, source: str = "<memory>") -> list[JSFinding]:
    findings: list[JSFinding] = []
    seen: set[tuple[str, str, str]] = set()
    for name, pattern in SECRET_PATTERNS.items():
        for match in re.finditer(pattern, content):
            value = match.group(0)
            if len(value) > 400 or value.lower() in ("localhost", "undefined", "null", "true", "false"):
                continue
            key = ("secret", _digest(value), source)
            if key in seen:
                continue
            seen.add(key)
            findings.append(JSFinding(kind="secret", value=_redact(value), source=source, context=_context(content, match.start(), match.end()), confidence=0.9, rule=name, tags=["secret"]))
    for idx, pattern in enumerate(ENDPOINT_PATTERNS):
        for match in re.finditer(pattern, content):
            raw = match.group(1) if match.lastindex else match.group(0)
            ep = raw.strip().strip("\"'")
            if len(ep) > 300 or not ep:
                continue
            key = ("endpoint", ep, source)
            if key in seen:
                continue
            seen.add(key)
            findings.append(JSFinding(kind="endpoint", value=ep, source=source, context=_context(content, match.start(), match.end()), confidence=0.75, rule=f"endpoint_{idx}", tags=["endpoint"]))
    return findings

def scan_text(content: str, source: str) -> list[dict[str, Any]]:
    findings: list[dict[str, Any]] = []
    for name, pattern in SECRET_PATTERNS.items():
        for match in re.finditer(pattern, content):
            value = match.group(0)
            if len(value) > 400 or value.lower() in ("localhost", "undefined", "null", "true", "false"):
                continue
            findings.append(
                {
                    "source": source,
                    "kind": "secret",
                    "name": name,
                    "redacted": _redact(value),
                    "sha256_16": _digest(value),
                }
            )
    for pattern in ENDPOINT_PATTERNS:
        for match in re.finditer(pattern, content):
            ep = match.group(0).strip("\"'")
            if (ep.startswith('"') and ep.endswith('"')) or (ep.startswith("'") and ep.endswith("'")):
                ep = ep[1:-1]
            if len(ep) > 300:
                continue
            findings.append({"source": source, "kind": "endpoint", "value": ep})
    return findings


def _fetch(url: str, headers: dict[str, str]) -> tuple[str | None, str | None]:
    response = HTTPClient(timeout=TIMEOUT_S, retries=0).request_raw(
        "GET", url, headers={"Accept": "*/*", **headers}
    )
    if response.status_code == 0:
        print(json.dumps({"source": url, "kind": "error", "error": response.error}))
        return None, None
    if response.status_code >= 400:
        print(json.dumps({"source": url, "kind": "error", "error": f"HTTP {response.status_code}"}))
        return None, None
    return response.text[:MAX_BYTES], response.headers.get("content-type", "")


def _script_srcs(html: str, base_url: str) -> list[str]:
    urls: list[str] = []
    for match in re.finditer(r'<script[^>]+src=["\']([^"\']+)["\']', html, re.I):
        src = match.group(1)
        if not src.startswith(("data:", "blob:")):
            urls.append(urljoin(base_url, src))
    return list(dict.fromkeys(urls))[:MAX_SCRIPTS]


def cmd_scan(target: str, headers: dict[str, str]) -> int:
    parsed = urlparse(target) if "://" in target else None
    if parsed:
        body, ctype = _fetch(target, headers)
        if body is None:
            return 4
        sources = [(target, body)]
        if ctype and "html" in ctype.lower():
            for script_url in _script_srcs(body, target):
                script_body, _ = _fetch(script_url, headers)
                if script_body:
                    sources.append((script_url, script_body))
    else:
        try:
            with open(target, encoding="utf-8", errors="replace") as f:
                sources = [(target, f.read(MAX_BYTES))]
        except OSError as exc:
            print(json.dumps({"kind": "error", "error": str(exc)}))
            return 4
    for source, body in sources:
        for f in scan_text(body, source):
            print(json.dumps(f, ensure_ascii=False))
    return 0


def build_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(prog="js_secrets.py", description=__doc__)
    parser.add_argument("target", help="URL (http/https) or local file to scan")
    parser.add_argument(
        "--header",
        action="append",
        default=[],
        help="Extra header 'Name: value' (repeat)",
    )
    return parser


def main(argv: list[str] | None = None) -> int:
    parser = build_parser()
    args = parser.parse_args(argv)
    headers: dict[str, str] = {}
    for h in args.header:
        if ":" in h:
            k, v = h.split(":", 1)
            headers[k.strip()] = v.strip()
    return cmd_scan(args.target, headers)


if __name__ == "__main__":
    raise SystemExit(main())
