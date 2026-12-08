"""Native URL/endpoint/parameter extraction from text, HTML, and JavaScript.

Consolidates capabilities inspired by LinkFinder, xnLinkFinder, ParamSpider,
waymore URL extraction, and URLess dedupe/normalization patterns.
"""
from __future__ import annotations

import re
from html import unescape
from typing import Any
from urllib.parse import parse_qsl, urljoin, urlparse, urlunparse

from core.contracts import ToolBase, ToolMeta, ToolResult

# URL-like patterns in text/JS/HTML
_URL_RE = re.compile(
    r"""(?:"|')((?:https?://|//|/)[^"'<>\s\\]{2,500}|(?:[a-zA-Z]{2,10}://)[^"'<>\s\\]{2,500})(?:"|')"""
)
_ABS_URL_RE = re.compile(r"\bhttps?://[^\s\"'<>\\)\]]{4,500}")
_REL_ENDPOINT_RE = re.compile(
    r"""(?:"|')(\/(?:api|v\d+|graphql|rest|admin|internal|auth|oauth|assets|static|uploads|_next|wp-json)[^"'<>\s\\]{0,300})(?:"|')""",
    re.I,
)
_PARAM_RE = re.compile(r"[?&]([a-zA-Z0-9_\-\[\].]{1,64})=")
_JS_FETCH_RE = re.compile(
    r"""(?:fetch|axios(?:\.[a-z]+)?|open|request|(?:get|post|put|patch|delete)\s*\(|url\s*[:=])\s*\(?\s*["'`](https?://[^"'`\s<>\\]+|/[^"'`\s<>\\]*)["'`]""",
    re.I,
)


def _clean_url(u: str) -> str:
    u = unescape(u.strip()).replace("\\/", "/")
    return u.strip("\"'`),;")


def normalize_url(url: str, base: str | None = None) -> str | None:
    url = _clean_url(url)
    if not url or url.startswith(("data:", "javascript:", "mailto:", "tel:", "blob:")):
        return None
    if url.startswith("//"):
        url = "https:" + url
    if base and url.startswith("/"):
        url = urljoin(base, url)
    parsed = urlparse(url)
    if parsed.scheme not in {"http", "https"}:
        return None
    if not parsed.netloc:
        return None
    # normalize: drop fragment, sort params for dedupe key but preserve original param order in output separately
    path = parsed.path or "/"
    norm = parsed._replace(fragment="", path=path)
    return urlunparse(norm)


def extract_urls(text: str, base: str | None = None, include_params: bool = True) -> dict[str, Any]:
    raw: list[str] = []
    for m in _URL_RE.finditer(text):
        raw.append(m.group(1))
    for m in _ABS_URL_RE.finditer(text):
        raw.append(m.group(0))
    for m in _REL_ENDPOINT_RE.finditer(text):
        raw.append(m.group(1))
    for m in _JS_FETCH_RE.finditer(text):
        raw.append(m.group(1))

    normalized: list[str] = []
    seen: set[str] = set()
    for r in raw:
        n = normalize_url(r, base=base)
        if not n:
            continue
        key = n
        if key in seen:
            continue
        seen.add(key)
        normalized.append(n)

    params: dict[str, set[str]] = {}
    endpoints: list[dict[str, Any]] = []
    for u in normalized:
        p = urlparse(u)
        q = parse_qsl(p.query, keep_blank_values=True)
        param_names = [k for k, _ in q]
        for k, _ in q:
            params.setdefault(k, set()).add(u)
        endpoints.append({
            "url": u,
            "path": p.path or "/",
            "params": param_names,
            "has_params": bool(param_names),
        })

    param_summary = [
        {"name": k, "count": len(v), "sample_urls": sorted(v)[:3]}
        for k, v in sorted(params.items(), key=lambda kv: (-len(kv[1]), kv[0]))
    ]
    return {
        "base": base,
        "urls": normalized,
        "count": len(normalized),
        "endpoints": endpoints,
        "params": param_summary,
        "param_count": len(param_summary),
    }


class UrlExtract(ToolBase):
    def meta(self) -> ToolMeta:
        return ToolMeta(
            name="url_extract",
            description="Extract and normalize URLs/endpoints/params from text, HTML, or JS",
            input_types=["url", "file", "text"],
            category="web",
            mode="passive",
            credit_cost=8,
        )

    def execute(self, target: str, flags: list[str] | None = None)-> ToolResult:
        flags = ToolBase.normalize_flags(flags)
        base = next((f.split("=", 1)[1] for f in flags if f.startswith("--base=")), None)
        text = target
        try:
            from pathlib import Path
            p = Path(target)
            if p.exists() and p.is_file():
                text = p.read_text(encoding="utf-8", errors="replace")
                base = base or target
        except Exception:
            pass
        if target.startswith(("http://", "https://")):
            try:
                from core.http.client import HTTPClient
                r = HTTPClient(timeout=10, user_agent='mago-kit/0.1').request_raw('GET', target)
                text = getattr(r, 'text', '') or ''
                base = base or target
            except Exception:
                text = ""
        res = extract_urls(text, base=base)
        return ToolResult(
            score=min(res["count"], 100),
            flags=["url_extract"],
            data=res,
            report={"findings": res["endpoints"][:200]},
        )


if __name__ == "__main__":  # pragma: no cover
    UrlExtract().main()
