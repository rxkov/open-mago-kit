"""HAR file parser (mitmproxy/Burp/ZAP ingestion boundary, native)."""
from __future__ import annotations

import json
from pathlib import Path
from typing import Any

from core.contracts import ToolBase, ToolMeta, ToolResult


def parse_har(path: str | Path) -> dict[str, Any]:
    p = Path(path)
    data = json.loads(p.read_text(encoding="utf-8", errors="ignore"))
    log = data.get("log", data)
    entries = log.get("entries", []) if isinstance(log, dict) else []
    reqs = []
    for e in entries:
        req = e.get("request", {}) if isinstance(e, dict) else {}
        resp = e.get("response", {}) if isinstance(e, dict) else {}
        reqs.append({
            "method": req.get("method"),
            "url": req.get("url"),
            "status": resp.get("status"),
            "mime": (resp.get("content") or {}).get("mimeType"),
            "time_ms": e.get("time"),
            "host": url_host(req.get("url", "")),
        })
    hosts = sorted({r["host"] for r in reqs if r.get("host")})
    return {"path": str(p), "count": len(reqs), "hosts": hosts, "entries": reqs}


def url_host(url: str) -> str | None:
    try:
        from urllib.parse import urlparse
        return urlparse(url).hostname
    except Exception:
        return None


class HARParse(ToolBase):
    def meta(self) -> ToolMeta:
        return ToolMeta(name="har_parse", description="Parse HAR files into normalized request/response entries", input_types=["file", "path", "har"], category="web", mode="passive", credit_cost=5)

    def execute(self, target: str, flags: list[str] | None = None)-> ToolResult:
        res = parse_har(target)
        return ToolResult(score=min(res["count"], 100), flags=["har_parse"], data=res, report={"findings": [{"method": e["method"], "url": e["url"], "status": e["status"]} for e in res["entries"][:200]]})


if __name__ == "__main__":  # pragma: no cover
    HARParse().main()
