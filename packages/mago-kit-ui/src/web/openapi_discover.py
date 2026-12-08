"""Discover endpoints from OpenAPI/Swagger documents."""
from __future__ import annotations

import json
from collections.abc import Callable
from typing import Any

from core.contracts import ToolBase, ToolMeta, ToolResult
from core.http.client import HTTPClient

FetchFn = Callable[..., Any]


def extract_openapi_paths(doc: dict[str, Any]) -> list[str]:
    paths = doc.get("paths") if isinstance(doc, dict) else None
    if not isinstance(paths, dict):
        return []
    return sorted([str(p) for p in paths])


def _default_fetch(url: str, timeout: int = 10):
    return HTTPClient(timeout=timeout, user_agent='mago-kit/0.1').request_raw('GET', url, allow_redirects=True)


def discover_openapi(base_url: str, fetch: FetchFn | None = None) -> dict[str, Any]:
    fetch = fetch or _default_fetch
    if not base_url.startswith(("http://", "https://")):
        base_url = "https://" + base_url
    base = base_url.rstrip('/')
    candidates = ["/openapi.json", "/swagger.json", "/v3/api-docs", "/swagger/v1/swagger.json"]
    for c in candidates:
        url = base + c
        try:
            r = fetch(url, timeout=10)
            if int(getattr(r, 'status_code', 0) or 0) != 200:
                continue
            text = getattr(r, 'text', '') or ''
            doc = json.loads(text)
            paths = extract_openapi_paths(doc)
            if paths:
                return {"target": base_url, "source": url, "paths": paths, "count": len(paths)}
        except Exception:
            continue
    return {"target": base_url, "source": None, "paths": [], "count": 0}


class OpenAPIDiscover(ToolBase):
    def meta(self) -> ToolMeta:
        return ToolMeta(
            name="openapi_discover",
            description="Discover API paths from OpenAPI/Swagger endpoints",
            input_types=["url", "domain"],
            category="web",
            mode="passive",
            credit_cost=8,
        )
    def execute(self, target: str, flags: list[str] | None = None)-> ToolResult:
        res = discover_openapi(target)
        return ToolResult(score=min(res["count"],100), flags=["openapi_discover"], data=res, report={"findings": res["paths"]})
