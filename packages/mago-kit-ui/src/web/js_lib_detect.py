"""Detect JS libraries and versions from HTML/script references (WhatWeb-adjacent, passive)."""
from __future__ import annotations

import re
from collections.abc import Callable
from typing import Any

from core.contracts import ToolBase, ToolMeta, ToolResult
from core.http.client import HTTPClient

FetchFn = Callable[..., Any]

# (name, regex over src+body, version group index or None)
_PATTERNS: list[tuple[str, re.Pattern[str]]] = [
    ("jQuery", re.compile(r"jquery(?:[.-](\d+\.\d+(?:\.\d+)?))?(?:\.min)?\.js", re.I)),
    ("jQuery UI", re.compile(r"jquery-ui(?:[.-](\d+\.\d+(?:\.\d+)?))?(?:\.min)?\.js", re.I)),
    ("Angular", re.compile(r"angular(?:[.-](\d+\.\d+(?:\.\d+)?))?(?:\.min)?\.js", re.I)),
    ("React", re.compile(r"react(?:[.-](\d+\.\d+(?:\.\d+)?))?(?:\.min)?\.js", re.I)),
    ("Vue", re.compile(r"vue(?:[.-](\d+\.\d+(?:\.\d+)?))?(?:\.min)?\.js", re.I)),
    ("Bootstrap", re.compile(r"bootstrap(?:[.-](\d+\.\d+(?:\.\d+)?))?(?:\.bundle)?(?:\.min)?\.js", re.I)),
    ("Lodash", re.compile(r"lodash(?:[.-](\d+\.\d+(?:\.\d+)?))?(?:\.min)?\.js", re.I)),
    ("Moment.js", re.compile(r"moment(?:[.-](\d+\.\d+(?:\.\d+)?))?(?:\.min)?\.js", re.I)),
    ("D3", re.compile(r"d3(?:[.-](\d+\.\d+(?:\.\d+)?))?(?:\.min)?\.js", re.I)),
]


def _default_fetch(url: str, timeout: int = 10):
    return HTTPClient(timeout=timeout, user_agent='mago-kit/0.1').request_raw('GET', url, allow_redirects=True)


def detect_js_libs(target: str, html: str | None = None, fetch: FetchFn | None = None) -> dict[str, Any]:
    url = target if target.startswith(("http://", "https://")) else "https://" + target
    if html is None:
        fetch = fetch or _default_fetch
        r = fetch(url, timeout=10)
        html = getattr(r, "text", "") or ""
    found = []
    seen = set()
    for name, pat in _PATTERNS:
        for m in pat.finditer(html):
            ver = m.group(1) if m.groups() else None
            key = (name.lower(), ver or "")
            if key in seen:
                continue
            seen.add(key)
            found.append({"name": name, "version": ver, "evidence": m.group(0)[:120], "confidence": "medium"})
    return {"target": url, "libraries": found, "count": len(found)}


class JsLibDetect(ToolBase):
    def meta(self) -> ToolMeta:
        return ToolMeta(
            name="js_lib_detect",
            description="Detect JS libraries and versions from HTML/script references (passive)",
            input_types=["url", "domain"],
            category="web",
            mode="passive",
            credit_cost=5,
        )

    def execute(self, target: str, flags: list[str] | None = None)-> ToolResult:
        res = detect_js_libs(target)
        return ToolResult(score=min(res["count"] * 15, 100), flags=["js_lib_detect"], data=res, report={"findings": res["libraries"]})


if __name__ == "__main__":  # pragma: no cover
    JsLibDetect().main()
