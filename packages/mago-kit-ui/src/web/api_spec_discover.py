"""API spec discovery (OpenAPI/Swagger, native).

Probes common spec endpoints and validates basic structure.
"""
from __future__ import annotations

import json
from collections.abc import Callable
from typing import Any

from core.async_exec import gather_limited, run_async
from core.contracts import ToolBase, ToolMeta, ToolResult
from core.http.client import HTTPClient
from core.rate_limit import RateLimiter
from core.store import StateStore

FetchFn = Callable[..., Any]
PATHS = [
    "/openapi.json", "/swagger.json", "/api-docs", "/v3/api-docs", "/v2/api-docs",
    "/swagger/v1/swagger.json", "/openapi.yaml", "/swagger.yaml", "/.well-known/openapi.json",
]
UI_PATHS = [
    "/swagger-ui.html", "/swagger-ui/", "/swagger-ui/index.html", "/docs", "/redoc", "/api/docs",
]


def _default_fetch(url: str, timeout: int = 10):
    return HTTPClient(timeout=timeout, user_agent='mago-kit/0.1').request_raw('GET', url, allow_redirects=True)


def _analyze_openapi(data: dict) -> list[dict[str, Any]]:
    findings: list[dict[str, Any]] = []
    if not isinstance(data, dict):
        return findings
    components = data.get("components", {}) if isinstance(data.get("components"), dict) else {}
    schemes = components.get("securitySchemes", {}) if isinstance(components.get("securitySchemes"), dict) else {}
    # swagger v2
    if not schemes and isinstance(data.get("securityDefinitions"), dict):
        schemes = data.get("securityDefinitions", {})
    global_sec = data.get("security")
    if not schemes:
        findings.append({"severity": "medium", "title": "No security schemes defined", "detail": "OpenAPI spec defines no securitySchemes/securityDefinitions"})
    if global_sec == [] or global_sec is None:
        findings.append({"severity": "low", "title": "No global security requirement", "detail": "Spec has no global security requirement; endpoints may be unauthenticated"})
    for name, scheme in schemes.items() if isinstance(schemes, dict) else []:
        if not isinstance(scheme, dict):
            continue
        stype = str(scheme.get("type", "")).lower()
        if stype == "http" and str(scheme.get("scheme", "")).lower() == "basic":
            findings.append({"severity": "low", "title": "HTTP Basic auth scheme", "detail": f"Scheme {name} uses HTTP Basic"})
        if stype == "apikey" and str(scheme.get("in", "")).lower() == "query":
            findings.append({"severity": "medium", "title": "API key in query param", "detail": f"Scheme {name} passes API key in query string"})
    return findings


def discover_api_specs(
    target: str,
    fetch: FetchFn | None = None,
    *,
    rate: float = 0.0,
    checkpoint_id: str | None = None,
    store: StateStore | None = None,
    async_mode: bool = False,
    concurrency: int = 8,
) -> dict[str, Any]:
    fetch = fetch or _default_fetch
    base = target.rstrip("/")
    if not base.startswith(("http://", "https://")):
        base = "https://" + base
    limiter = RateLimiter(rate) if rate and rate > 0 else None
    found: list[dict[str, Any]] = []
    tested: set[str] = set()
    resumed = False
    all_paths = [("spec", p) for p in PATHS] + [("ui", p) for p in UI_PATHS]

    if checkpoint_id and store is not None:
        state = store.get(checkpoint_id, "api_spec_discover", default={})
        if isinstance(state, dict) and state.get("target") == base:
            tested = set(state.get("tested", []))
            found = list(state.get("found", []))
            resumed = bool(tested)
        store.start_run(checkpoint_id, target=base, tool="api_spec_discover", meta={"total": len(all_paths)})

    def persist() -> None:
        if checkpoint_id and store is not None:
            store.set(checkpoint_id, "api_spec_discover", {"target": base, "tested": sorted(tested), "found": found, "total": len(all_paths)})

    def probe(item: tuple[str, str]):
        kind, path = item
        if limiter is not None:
            limiter.wait()
        url = base + path
        try:
            r = fetch(url, timeout=10)
            status = int(getattr(r, "status_code", 0) or 0)
            text = getattr(r, "text", "") or ""
            if status != 200 or not text.strip():
                return path, None
            if kind == "spec":
                spec_type = None
                info = {}
                data = None
                if text.lstrip().startswith("{"):
                    try:
                        data = json.loads(text)
                        if isinstance(data, dict) and ("openapi" in data or "swagger" in data):
                            spec_type = "openapi" if "openapi" in data else "swagger"
                            info = data.get("info", {}) if isinstance(data.get("info"), dict) else {}
                    except Exception:
                        data = None
                if spec_type is None and ("openapi:" in text or "swagger:" in text):
                    spec_type = "openapi-yaml" if "openapi:" in text else "swagger-yaml"
                security_findings: list[dict[str, Any]] = []
                if spec_type in ("openapi", "swagger") and isinstance(data, dict):
                    security_findings = _analyze_openapi(data)
                if spec_type:
                    return path, {
                        "url": url, "path": path, "status": status, "type": spec_type,
                        "title": info.get("title"), "version": info.get("version"),
                        "security_findings": security_findings,
                    }
            else:
                low = text.lower()
                if "swagger-ui" in low or "swagger ui" in low or "redoc" in low or "openapi" in low:
                    return path, {"url": url, "path": path, "status": status, "type": "api-ui", "title": None, "version": None}
        except Exception:
            return path, None
        return path, None

    pending = [(k, p) for k, p in all_paths if p not in tested]
    persist()
    if async_mode and pending:
        async def worker(item: tuple[str, str]):
            return await __import__("asyncio").to_thread(probe, item)
        rows = run_async(gather_limited(pending, worker, limit=max(1, concurrency), return_exceptions=True))
        for item in rows:
            if isinstance(item, Exception):
                continue
            path, row = item
            tested.add(path)
            if row:
                found.append(row)
            persist()
    else:
        for item in pending:
            path, row = probe(item)
            tested.add(path)
            if row:
                found.append(row)
            persist()

    if checkpoint_id and store is not None:
        store.finish_run(checkpoint_id, status="done")
        persist()
    all_sec = [f for item in found for f in item.get("security_findings", [])]
    return {"target": base, "found": found, "count": len(found), "security_findings": all_sec, "security_finding_count": len(all_sec), "checkpoint_id": checkpoint_id, "resumed": resumed, "rate_limit": {"enabled": bool(limiter), "rate_per_second": rate}, "mode": "async" if async_mode else "sync"}


class APISpecDiscover(ToolBase):
    def meta(self) -> ToolMeta:
        return ToolMeta(name="api_spec_discover", description="Discover OpenAPI/Swagger spec and UI endpoints", input_types=["url", "domain"], category="web", mode="passive", credit_cost=8)

    def execute(self, target: str, flags: list[str] | None = None)-> ToolResult:
        flags = ToolBase.normalize_flags(flags)
        rate = float(next((f.split("=", 1)[1] for f in flags if f.startswith("--rate=")), "0"))
        checkpoint_id = next((f.split("=", 1)[1] for f in flags if f.startswith("--checkpoint=")), None)
        async_mode = "--async" in flags
        concurrency = int(next((f.split("=", 1)[1] for f in flags if f.startswith("--concurrency=")), "8"))
        store = StateStore() if checkpoint_id else None
        res = discover_api_specs(target, rate=rate, checkpoint_id=checkpoint_id, store=store, async_mode=async_mode, concurrency=concurrency)
        return ToolResult(score=min(res["count"] * 30, 100), flags=["api_spec_discover"], data=res, report={"findings": res["found"]})


if __name__ == "__main__":  # pragma: no cover
    APISpecDiscover().main()
