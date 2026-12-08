"""Native JavaScript parser/analyzer (endpoints, imports, source maps, hints)."""
from __future__ import annotations

import re
from pathlib import Path
from typing import Any

from core.contracts import ToolBase, ToolMeta, ToolResult
from web.url_extract import extract_urls

_SOURCEMAP_RE = re.compile(r"(?mi)//[#@]\s*sourceMappingURL\s*=\s*(\S+)")
_IMPORT_RE = re.compile(r"""(?:import\s+(?:[^'";]+?\s+from\s+)?|import\s*\(\s*|require\s*\(\s*)["'`]([^"'`]+)["'`]""", re.I)
_FETCH_RE = re.compile(r"""(?:fetch|axios(?:\.[a-z]+)?|\.open\(|\.(?:get|post|put|patch|delete)\()\s*\(\s*["'`]([^"'`]+)["'`]""", re.I)
_SECRET_HINT_RE = re.compile(r"""(?i)(api[_-]?key|secret|token|password|authorization|bearer|client[_-]?secret)\s*[:=]\s*["'`]([A-Za-z0-9_\-\.=:/+]{6,120})["'`]""")


def parse_js(text: str, base: str | None = None) -> dict[str, Any]:
    source_map = _SOURCEMAP_RE.findall(text or "")
    imports = []
    seen_imp = set()
    for m in _IMPORT_RE.findall(text or ""):
        v = m.strip()
        if v and v not in seen_imp:
            seen_imp.add(v)
            imports.append(v)
    fetch_endpoints = []
    seen_ep = set()
    for m in _FETCH_RE.findall(text or ""):
        v = m.strip()
        if v and v not in seen_ep:
            seen_ep.add(v)
            fetch_endpoints.append(v)
    urls = extract_urls(text or "", base=base)
    secret_hints = []
    seen_sec = set()
    for name, value in _SECRET_HINT_RE.findall(text or ""):
        key = (name.lower(), value)
        if key in seen_sec:
            continue
        seen_sec.add(key)
        masked = value[:4] + "***" + value[-2:] if len(value) > 8 else "***"
        secret_hints.append({"name": name, "value_masked": masked})
    return {
        "source_maps": source_map[:20],
        "imports": imports[:200],
        "import_count": len(imports),
        "fetch_endpoints": fetch_endpoints[:200],
        "urls": urls.get("urls", [])[:200],
        "url_count": urls.get("count", 0),
        "params": urls.get("params", [])[:100],
        "secret_hints": secret_hints[:50],
        "secret_hint_count": len(secret_hints),
    }


class JsParse(ToolBase):
    def meta(self) -> ToolMeta:
        return ToolMeta(
            name="js_parse",
            description="Parse JavaScript for endpoints, imports, source maps, and secret hints (native)",
            input_types=["path", "file", "url", "text"],
            category="web",
            mode="passive",
            credit_cost=2,
        )

    def execute(self, target: str, flags: list[str] | None = None) -> ToolResult:
        flags = ToolBase.normalize_flags(flags)
        base = next((f.split("=", 1)[1] for f in flags if f.startswith("--base=")), None)
        text = target
        p = Path(target).expanduser()
        if p.exists() and p.is_file():
            text = p.read_text(encoding="utf-8", errors="replace")
        elif target.startswith(("http://", "https://")):
            try:
                from core.http.client import HTTPClient
                r = HTTPClient(timeout=10, user_agent='mago-kit/0.1').request_raw('GET', target)
                text = getattr(r, "text", "") or ""
                base = base or target
            except Exception as e:
                return ToolResult(score=0, flags=["js_parse"], data={"error": str(e)}, error=str(e))
        res = parse_js(text, base=base)
        findings = [{"url": u} for u in res["urls"][:50]] + [{"source_map": s} for s in res["source_maps"][:10]]
        return ToolResult(score=min(res["url_count"] + res["import_count"] + res["secret_hint_count"], 100), flags=["js_parse"], data=res, report={"findings": findings})


if __name__ == "__main__":  # pragma: no cover
    JsParse().main()
