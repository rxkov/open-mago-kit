"""JS harvest: extract endpoints and secrets from JS/text (SecretFinder/LinkFinder-inspired consolidation)."""
from __future__ import annotations

from collections.abc import Callable
from pathlib import Path
from typing import Any

from core.contracts import ToolBase, ToolMeta, ToolResult
from core.http.client import HTTPClient
from defense.secrets.scanner import scan_text
from web.url_extract import extract_urls

FetchFn = Callable[..., Any]


def _default_fetch(url: str, timeout: int = 10):
    return HTTPClient(timeout=timeout, user_agent="mago-kit/0.1").request_raw("GET", url, allow_redirects=True)


def harvest_js(target: str, fetch: FetchFn | None = None) -> dict[str, Any]:
    text = ""
    source = target
    p = Path(target)
    if p.exists() and p.is_file():
        text = p.read_text(encoding="utf-8", errors="ignore")
        source = str(p)
    elif target.startswith(("http://", "https://")):
        fetch = fetch or _default_fetch
        r = fetch(target, timeout=10)
        text = getattr(r, "text", "") or ""
        source = target
    else:
        text = target
    base = source if source.startswith("http") else None
    urls_res = extract_urls(text, base=base)
    # also capture relative endpoints when no base
    rel_eps = []
    if not base:
        import re
        for m in re.finditer(r"""(?:"|')(\/[a-zA-Z0-9_./?=&%-]{3,200})(?:"|')""", text):
            ep = m.group(1)
            if ep.startswith("//"):
                continue
            if ep not in rel_eps:
                rel_eps.append(ep)
    urls = list(urls_res.get("urls", []))
    for ep in rel_eps:
        if ep not in urls:
            urls.append(ep)
    secret_findings = scan_text(text, source=source)
    secrets = [f.as_dict() if hasattr(f, "as_dict") else {"rule": f.rule, "redacted": f.redacted} for f in secret_findings]
    return {
        "source": source,
        "urls": urls,
        "url_count": len(urls),
        "params": urls_res.get("params", []),
        "relative_endpoints": rel_eps,
        "secrets": secrets,
        "secret_count": len(secrets),
    }


class JSHarvest(ToolBase):
    def meta(self) -> ToolMeta:
        return ToolMeta(name="js_harvest", description="Extract endpoints and secrets from JS/text (SecretFinder/LinkFinder-inspired)", input_types=["url", "file", "text"], category="web", mode="passive", credit_cost=8)

    def execute(self, target: str, flags: list[str] | None = None)-> ToolResult:
        res = harvest_js(target)
        score = min(res["url_count"] * 2 + res["secret_count"] * 10, 100)
        return ToolResult(score=score, flags=["js_harvest"], data=res, report={"findings": [{"type": "secret", **s} for s in res["secrets"][:50]] + [{"type": "url", "url": u} for u in res["urls"][:50]]})


if __name__ == "__main__":  # pragma: no cover
    JSHarvest().main()
