"""Wayback CDX parameter miner (ParamSpider-inspired, native).

Mines archived URLs for a domain, normalizes param values with placeholder,
dedupes, filters noisy static assets, and enforces in-scope host. Fetch-injectable.
"""
from __future__ import annotations

import contextlib
import re
from collections.abc import Callable
from typing import Any
from urllib.parse import parse_qs, urlsplit

from core.contracts import ToolBase, ToolMeta, ToolResult
from core.http.client import HTTPClient
from recon.url.models import WaybackParamRecord
from recon.url.normalize import normalize_url

__all__ = ["WaybackParamsTool", "mine", "normalize_url"]

_DOMAIN_RE = re.compile(r"^(?:[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?\.)+[A-Za-z]{2,63}$")
FetchFn = Callable[..., Any]


def _default_fetch(url: str, params: dict[str, str] | None = None, timeout: int = 20):
    from urllib.parse import urlencode

    full_url = url
    if params:
        full_url = url + "?" + urlencode(params)
    return HTTPClient(timeout=timeout, user_agent='mago-kit/0.1').request_raw('GET', full_url)


def _fetch_cdx(domain: str, limit: int = 10000, fetch: FetchFn | None = None) -> str:
    url = "https://web.archive.org/cdx/search/cdx"
    params = {
        "url": f"{domain}/*",
        "output": "text",
        "fl": "original",
        "collapse": "urlkey",
        "limit": str(limit),
    }
    fn = fetch or _default_fetch
    resp = fn(url, params=params, timeout=20)
    status = int(getattr(resp, "status_code", 0) or 0)
    if status and status >= 400:
        raise RuntimeError(f"CDX HTTP {status}")
    return getattr(resp, "text", "") or ""


def mine(
    domain: str,
    *,
    placeholder: str = "FUZZ",
    limit: int = 10000,
    fetch: FetchFn | None = None,
) -> list[WaybackParamRecord]:
    domain = domain.strip().lower().rstrip(".")
    if not _DOMAIN_RE.match(domain):
        raise ValueError(f"invalid domain: {domain}")
    try:
        raw = _fetch_cdx(domain, limit=limit, fetch=fetch)
    except TypeError:
        raw = _fetch_cdx(domain, limit=limit)
    out: list[WaybackParamRecord] = []
    seen: set[str] = set()
    for line in raw.splitlines():
        line = line.strip()
        if not line or line.startswith("#"):
            continue
        normalized = normalize_url(line, placeholder=placeholder)
        if not normalized:
            continue
        parts = urlsplit(normalized)
        host = parts.netloc.lower()
        if host != domain and not host.endswith("." + domain):
            continue
        if normalized in seen:
            continue
        seen.add(normalized)
        params = {k: list(v) for k, v in parse_qs(parts.query, keep_blank_values=True).items()}
        rec = WaybackParamRecord(
            original=line,
            normalized=normalized,
            host=host,
            path=parts.path,
            params=params,
            has_params=bool(params),
        )
        out.append(rec)
        if len(out) >= limit:
            break
    return out


class WaybackParamsTool(ToolBase):
    def meta(self) -> ToolMeta:
        return ToolMeta(
            name="wayback_params",
            description="Mine Wayback CDX for in-scope parameterized URLs (ParamSpider-adjacent, passive)",
            input_types=["domain"],
            category="recon",
            mode="passive",
            credit_cost=15,
        )

    def execute(self, target: str, flags: list[str] | None = None)-> ToolResult:
        flags = ToolBase.normalize_flags(flags)
        limit = 1000
        placeholder = "FUZZ"
        for f in flags:
            if f.startswith("--limit="):
                with contextlib.suppress(Exception):
                    limit = int(f.split("=", 1)[1])
            if f.startswith("--placeholder="):
                placeholder = f.split("=", 1)[1] or "FUZZ"
        try:
            recs = mine(target, placeholder=placeholder, limit=limit)
        except Exception as e:
            return ToolResult(score=0, flags=["wayback_params", "error"], data={"domain": target, "error": str(e)[:200]})
        urls = [r.normalized for r in recs]
        return ToolResult(
            score=min(len(urls), 100),
            flags=["wayback_params"],
            data={
                "domain": target.strip().lower().rstrip("."),
                "placeholder": placeholder,
                "count": len(urls),
                "urls": urls,
                "records": [
                    {"original": r.original, "normalized": r.normalized, "host": r.host, "path": r.path, "params": r.params}
                    for r in recs[:500]
                ],
            },
            report={"findings": [{"url": u} for u in urls[:200]]},
        )


if __name__ == "__main__":  # pragma: no cover
    WaybackParamsTool().main()
