"""Native robots.txt / sitemap.xml parser CLI tool."""
from __future__ import annotations

from pathlib import Path
from typing import Any

from core.contracts import ToolBase, ToolMeta, ToolResult
from web.crawler import parse_robots, parse_sitemap


def parse_robots_or_sitemap(text: str, kind: str = "auto", base_url: str = "") -> dict[str, Any]:
    sample = (text or "").lstrip().lower()
    detected = kind
    if kind == "auto":
        if sample.startswith("<") or "<urlset" in sample or "<sitemapindex" in sample:
            detected = "sitemap"
        else:
            detected = "robots"
    if detected == "sitemap":
        locs = parse_sitemap(text, base_url=base_url)
        return {"type": "sitemap", "urls": locs, "url_count": len(locs)}
    robots = parse_robots(text)
    return {
        "type": "robots",
        "disallow": robots.get("disallow", []),
        "allow": robots.get("allow", []),
        "sitemaps": robots.get("sitemaps", []),
        "disallow_count": len(robots.get("disallow", [])),
        "sitemap_count": len(robots.get("sitemaps", [])),
    }


class RobotsSitemapParse(ToolBase):
    def meta(self) -> ToolMeta:
        return ToolMeta(
            name="robots_sitemap_parse",
            description="Parse robots.txt or sitemap.xml content into structured fields",
            input_types=["path", "file", "url", "text"],
            category="web",
            mode="passive",
            credit_cost=1,
        )

    def execute(self, target: str, flags: list[str] | None = None) -> ToolResult:
        flags = ToolBase.normalize_flags(flags)
        kind = next((f.split("=", 1)[1] for f in flags if f.startswith("--type=")), "auto")
        base_url = next((f.split("=", 1)[1] for f in flags if f.startswith("--base=")), "")
        raw = target
        p = Path(target).expanduser()
        if p.exists() and p.is_file():
            raw = p.read_text(encoding="utf-8", errors="replace")
        elif target.startswith(("http://", "https://")):
            try:
                from core.http.client import HTTPClient
                r = HTTPClient(timeout=10, user_agent="mago-kit/0.1").request_raw("GET", target)
                raw = r.text if r.status_code else ""
                base_url = base_url or target
            except Exception as e:
                return ToolResult(score=0, flags=["robots_sitemap_parse"], data={"error": str(e)}, error=str(e))
        res = parse_robots_or_sitemap(raw, kind=kind, base_url=base_url)
        return ToolResult(score=100, flags=["robots_sitemap_parse"], data=res, report={"findings": [res]})


if __name__ == "__main__":  # pragma: no cover
    RobotsSitemapParse().main()
