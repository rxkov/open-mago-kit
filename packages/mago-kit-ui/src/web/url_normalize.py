"""URL normalization, deduplication and filtering (URLess-adjacent subset)."""
from __future__ import annotations

from pathlib import Path
from typing import Any
from urllib.parse import parse_qsl, urlencode, urlsplit, urlunsplit

from core.contracts import ToolBase, ToolMeta, ToolResult

DEFAULT_PORTS = {"http": 80, "https": 443}


def normalize_url(url: str, *, strip_fragment: bool = True, sort_query: bool = True) -> str:
    u = url.strip()
    if not u:
        return ""
    if "://" not in u:
        u = "https://" + u
    try:
        parts = urlsplit(u)
    except Exception:
        return url.strip()
    scheme = (parts.scheme or "https").lower()
    host = (parts.hostname or "").lower()
    if not host:
        return url.strip()
    port = parts.port
    if port and port == DEFAULT_PORTS.get(scheme):
        port = None
    netloc = host
    if port:
        netloc = f"{host}:{port}"
    if parts.username:
        auth = parts.username
        if parts.password:
            auth += ":" + parts.password
        netloc = f"{auth}@{netloc}"
    path = parts.path or "/"
    query = parts.query
    if sort_query and query:
        query = urlencode(sorted(parse_qsl(query, keep_blank_values=True)), doseq=True)
    fragment = "" if strip_fragment else parts.fragment
    return urlunsplit((scheme, netloc, path, query, fragment))


def process_urls(urls: list[str], *, strip_fragment: bool = True, sort_query: bool = True, allowed_schemes: set[str] | None = None, domain: str | None = None) -> dict[str, Any]:
    allowed_schemes = allowed_schemes or {"http", "https"}
    domain = domain.lower().strip().lstrip(".") if domain else None
    normalized = []
    seen = set()
    duplicates = 0
    filtered = 0
    for raw in urls:
        n = normalize_url(raw, strip_fragment=strip_fragment, sort_query=sort_query)
        if not n:
            continue
        try:
            p = urlsplit(n)
        except Exception:
            filtered += 1
            continue
        if p.scheme not in allowed_schemes:
            filtered += 1
            continue
        host = (p.hostname or "").lower()
        if domain and not (host == domain or host.endswith("." + domain)):
            filtered += 1
            continue
        if n in seen:
            duplicates += 1
            continue
        seen.add(n)
        normalized.append(n)
    return {
        "input_count": len(urls),
        "count": len(normalized),
        "duplicates_removed": duplicates,
        "filtered_out": filtered,
        "urls": normalized,
    }


class URLNormalize(ToolBase):
    def meta(self) -> ToolMeta:
        return ToolMeta(
            name="url_normalize",
            description="Normalize, dedupe and filter URLs (URLess-adjacent subset)",
            input_types=["file", "text", "url"],
            category="web",
            mode="passive",
            credit_cost=2,
        )

    def execute(self, target: str, flags: list[str] | None = None)-> ToolResult:
        flags = ToolBase.normalize_flags(flags)
        strip_fragment = "--keep-fragment" not in flags
        sort_query = "--no-sort-query" not in flags
        domain = next((f.split("=", 1)[1] for f in flags if f.startswith("--domain=")), None)
        p = Path(target)
        if p.exists() and p.is_file():
            urls = [line.strip() for line in p.read_text(encoding="utf-8", errors="ignore").splitlines() if line.strip()]
        else:
            # accept newline/comma/space separated
            raw = target.replace(",", "\n")
            urls = [line.strip() for line in raw.splitlines() if line.strip()]
        res = process_urls(urls, strip_fragment=strip_fragment, sort_query=sort_query, domain=domain)
        return ToolResult(score=min(res["count"], 100), flags=["url_normalize"], data=res, report={"findings": res["urls"][:200]})


if __name__ == "__main__":  # pragma: no cover
    URLNormalize().main()
