"""Source map discovery and extraction (sourcemapper-inspired, native/safe).

Detects SourceMap references in JavaScript responses (header or //# sourceMappingURL),
fetches source maps, and extracts source file lists/content metadata. Does not write
files unless explicitly requested by caller API; tool returns structured findings.
"""
from __future__ import annotations

import base64
import json
import re
from typing import Any
from urllib.parse import urljoin

from core.contracts import ToolBase, ToolMeta, ToolResult
from core.http.client import HTTPClient

SOURCE_MAP_RE = re.compile(r"(?m)//[#@]\s*sourceMappingURL=(\S+)")
X_SOURCE_MAP_HEADERS = ("sourcemap", "x-sourcemap")


def _default_get(url: str, timeout: int = 10):
    return HTTPClient(timeout=timeout, user_agent='mago-kit/0.1', verify=False).request('GET', url, allow_redirects=True, raise_for_status=False)


def _decode_data_uri(uri: str) -> dict[str, Any] | None:
    m = re.match(r"^data:[^,]*base64,(.*)$", uri, re.I | re.S)
    if not m:
        return None
    try:
        raw = base64.b64decode(m.group(1))
        return json.loads(raw.decode("utf-8", errors="replace"))
    except Exception:
        return None


def extract_sourcemaps(js_url: str, timeout: int = 10, fetch=None) -> dict[str, Any]:
    get = fetch or _default_get
    res: dict[str, Any] = {"target": js_url, "sourcemaps": [], "sources": [], "count": 0}
    try:
        r = get(js_url, timeout=timeout)
    except Exception as e:
        res["error"] = str(e)
        return res
    res["status"] = int(getattr(r, "status_code", 0) or 0)
    body = getattr(r, "text", "") or ""
    headers = {str(k).lower(): str(v) for k, v in (getattr(r, "headers", {}) or {}).items()}

    candidates: list[str] = []
    for h in X_SOURCE_MAP_HEADERS:
        if h in headers and headers[h].strip():
            candidates.append(headers[h].strip())
    for m in SOURCE_MAP_RE.finditer(body):
        candidates.append(m.group(1).strip())

    seen = set()
    for cand in candidates:
        if cand in seen:
            continue
        seen.add(cand)
        sm: dict[str, Any] | None = None
        sm_url = cand
        if cand.startswith("data:"):
            sm = _decode_data_uri(cand)
            sm_url = "data:..."
        else:
            sm_url = urljoin(js_url, cand)
            try:
                smr = get(sm_url, timeout=timeout)
                if smr.status_code == 200:
                    sm = smr.json()
            except Exception:
                sm = None
        if not isinstance(sm, dict):
            continue
        sources = sm.get("sources") if isinstance(sm.get("sources"), list) else []
        contents = sm.get("sourcesContent") if isinstance(sm.get("sourcesContent"), list) else []
        item = {
            "url": sm_url,
            "version": sm.get("version"),
            "source_count": len(sources),
            "has_sources_content": bool(contents),
            "sources": [str(s) for s in sources[:200]],
        }
        res["sourcemaps"].append(item)
        res["sources"].extend([str(s) for s in sources])
    # dedupe sources
    res["sources"] = sorted(set(res["sources"]))
    res["count"] = len(res["sourcemaps"])
    return res


class SourcemapExtract(ToolBase):
    def meta(self) -> ToolMeta:
        return ToolMeta(
            name="sourcemap_extract",
            description="Discover and parse JavaScript source maps for exposed source paths",
            input_types=["url"],
            category="web",
            mode="passive",
            credit_cost=10,
        )

    def execute(self, target: str, flags: list[str] | None = None)-> ToolResult:
        if not target.startswith(("http://", "https://")):
            target = "https://" + target
        res = extract_sourcemaps(target)
        score = min(res["count"] * 25 + min(len(res.get("sources", [])), 20), 100)
        return ToolResult(score=score, flags=["sourcemap_extract"], data=res, report={"findings": res["sourcemaps"]})


if __name__ == "__main__":  # pragma: no cover
    SourcemapExtract().main()
