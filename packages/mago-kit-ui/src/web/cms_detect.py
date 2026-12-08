"""Native CMS detection (inspired by WhatWeb/droopescan/CMSeeK patterns, implemented natively).

Passive detection from HTML, headers, cookies; optional bounded active CMS path probes.
"""
from __future__ import annotations

import re
from collections.abc import Callable
from typing import Any

from core.async_exec import gather_limited, run_async
from core.contracts import ToolBase, ToolMeta, ToolResult
from core.http.client import HTTPClient
from core.rate_limit import RateLimiter
from core.store import StateStore

FetchFn = Callable[..., Any]

_CMS_SIGNATURES: list[tuple[str, Callable[[dict[str, str], str, dict[str, str]], bool]]] = [
    ("WordPress", lambda h, b, c: "wp-content" in b.lower() or "wp-includes" in b.lower() or "wordpress" in b.lower() or "wp-json" in b.lower()),
    ("Drupal", lambda h, b, c: "drupal-settings-json" in b.lower() or "sites/default/files" in b.lower() or "x-drupal-cache" in h or "drupal" in h.get("x-generator", "").lower()),
    ("Joomla", lambda h, b, c: "joomla!" in b.lower() or "/media/jui/" in b.lower() or "content=\"joomla" in b.lower()),
    ("Magento", lambda h, b, c: "mage/cookies" in b.lower() or "magento" in b.lower() or "x-magento" in " ".join(h.keys())),
    ("Shopify", lambda h, b, c: "cdn.shopify.com" in b.lower() or "x-shopid" in h or "shopify" in b.lower()),
    ("Ghost", lambda h, b, c: "ghost/" in b.lower() or "x-ghost-cache-status" in h),
    ("Laravel", lambda h, b, c: "laravel_session" in " ".join(c.keys()) or ("x-powered-by" in h and "laravel" in b.lower())),
    ("Django", lambda h, b, c: "csrftoken" in " ".join(c.keys()) and ("django" in b.lower() or "__admin_media_prefix__" in b.lower())),
    ("Next.js", lambda h, b, c: "__next" in b.lower() or "_next/static" in b.lower()),
    ("React SPA", lambda h, b, c: "data-reactroot" in b.lower() or "react-dom" in b.lower()),
    ("Vue.js", lambda h, b, c: "data-v-" in b.lower() or "__vue__" in b.lower()),
    ("Angular", lambda h, b, c: "ng-version" in b.lower() or "ng-app" in b.lower()),
    ("Liferay", lambda h, b, c: "liferay" in b.lower() or "liferay.aui" in b.lower()),
    ("SharePoint", lambda h, b, c: "microsoftsharepointteamservices" in h.get("microsoftsharepointteamservices", "").lower() or "_layouts/" in b.lower()),
]

# Bounded active probes (droopescan-inspired). Only used when active=True.
ACTIVE_PROBES: list[tuple[str, str, str]] = [
    ("WordPress", "/wp-login.php", "wp-login"),
    ("WordPress", "/wp-content/", "wp-content"),
    ("Drupal", "/CHANGELOG.txt", "drupal"),
    ("Joomla", "/administrator/", "joomla"),
    ("Magento", "/store/pub/static/", "magento"),
    ("Ghost", "/ghost/", "ghost"),
    ("Liferay", "/o/", "liferay"),
    ("SharePoint", "/_layouts/15/", "sharepoint"),
]


def _default_fetch(url: str, timeout: int = 10, allow_redirects: bool = True):
    return HTTPClient(timeout=timeout, user_agent='mago-kit/0.1').request_raw('GET', url, allow_redirects=allow_redirects)


def _cookies_to_dict(resp: Any) -> dict[str, str]:
    cookies = {}
    jar = getattr(resp, "cookies", None)
    if jar is None:
        return cookies
    try:
        for c in jar:
            cookies[str(getattr(c, "name", "")).lower()] = str(getattr(c, "value", ""))
    except Exception:
        try:
            for k, v in jar.items():
                cookies[str(k).lower()] = str(v)
        except Exception:
            pass
    return cookies


def _active_probe_cms(base: str, fetch: FetchFn, timeout: int = 8) -> list[dict[str, Any]]:
    findings = []
    for cms_name, path, marker in ACTIVE_PROBES:
        try:
            r = fetch(base.rstrip("/") + path, timeout=timeout, allow_redirects=False)
            status = int(getattr(r, "status_code", 0) or 0)
            body = (getattr(r, "text", "") or "").lower()
            if status in {200, 301, 302, 401, 403} and (marker in body or marker.replace("-", "") in body or status in {200, 301, 302}):
                findings.append({"name": cms_name, "confidence": "medium", "evidence": path, "status": status, "source": "active"})
        except Exception:
            continue
    return findings


def detect_cms(target: str, fetch: FetchFn | None = None, timeout: int = 10, active: bool = False) -> dict[str, Any]:
    fetch = fetch or _default_fetch
    url = target if target.startswith(("http://", "https://")) else "https://" + target
    resp = fetch(url, timeout=timeout, allow_redirects=True)
    headers = {str(k).lower(): str(v) for k, v in (getattr(resp, "headers", {}) or {}).items()}
    body = getattr(resp, "text", "") or ""
    cookies = _cookies_to_dict(resp)
    status = int(getattr(resp, "status_code", 0) or 0)

    cms: list[dict[str, Any]] = []
    for name, pred in _CMS_SIGNATURES:
        try:
            if pred(headers, body, cookies):
                cms.append({"name": name, "confidence": "medium"})
        except Exception:
            continue

    # Generator meta tag
    m = re.search(r'<meta[^>]+name=["\']generator["\'][^>]+content=["\']([^"\']+)["\']', body, re.I)
    generator = m.group(1).strip() if m else None
    if generator:
        gname = generator.split("/")[0].split()[0]
        if not any(c["name"].lower() == gname.lower() for c in cms):
            cms.append({"name": gname, "confidence": "high", "version_hint": generator})

    active_hits = _active_probe_cms(url, fetch, timeout=min(timeout, 8)) if active else []
    for hit in active_hits:
        if not any(c["name"].lower() == hit["name"].lower() for c in cms):
            cms.append(hit)

    seen = set()
    uniq = []
    for c in cms:
        key = c["name"].lower()
        if key in seen:
            continue
        seen.add(key)
        uniq.append(c)

    return {
        "target": url,
        "status": status,
        "cms": uniq,
        "generator": generator,
        "active": active,
        "active_probes": active_hits,
        "count": len(uniq),
    }


def detect_cms_many(
    targets: list[str],
    *,
    fetch: FetchFn | None = None,
    active: bool = False,
    rate: float = 0.0,
    checkpoint_id: str | None = None,
    store: StateStore | None = None,
    async_mode: bool = False,
    concurrency: int = 4,
) -> dict[str, Any]:
    fetch = fetch or _default_fetch
    limiter = RateLimiter(rate) if rate and rate > 0 else None
    norm_targets = []
    for t in targets:
        t = t.strip()
        if not t:
            continue
        if not t.startswith(("http://", "https://")):
            t = "https://" + t
        norm_targets.append(t)
    results: list[dict[str, Any]] = []
    seen: set[str] = set()
    resumed = False
    if checkpoint_id and store is not None:
        state = store.get(checkpoint_id, "cms_detect", default={})
        if isinstance(state, dict) and state.get("targets") == norm_targets and bool(state.get("active")) == bool(active):
            results = list(state.get("results") or [])
            seen = {str(x.get("target")) for x in results if isinstance(x, dict)}
            resumed = bool(results)
        store.start_run(checkpoint_id, target=",".join(norm_targets[:3]), tool="cms_detect", meta={"total": len(norm_targets), "active": active})

    def persist() -> None:
        if checkpoint_id and store is not None:
            store.set(checkpoint_id, "cms_detect", {"targets": norm_targets, "results": results, "total": len(norm_targets), "active": active})

    def one(target: str) -> dict[str, Any]:
        if limiter is not None:
            limiter.wait()
        try:
            return detect_cms(target, fetch=fetch, active=active)
        except Exception as e:
            return {"target": target, "status": 0, "error": str(e)[:200], "cms": [], "generator": None, "active": active, "active_probes": [], "count": 0}

    pending = [t for t in norm_targets if t not in seen]
    persist()
    if async_mode and pending:
        async def worker(target: str):
            return await __import__("asyncio").to_thread(one, target)
        rows = run_async(gather_limited(pending, worker, limit=max(1, concurrency), return_exceptions=True))
        for row in rows:
            if isinstance(row, Exception):
                continue
            results.append(row)
            persist()
    else:
        for target in pending:
            results.append(one(target))
            persist()

    if checkpoint_id and store is not None:
        store.finish_run(checkpoint_id, status="done")
        persist()
    return {
        "targets": norm_targets,
        "results": results,
        "count": len(results),
        "checkpoint_id": checkpoint_id,
        "resumed": resumed,
        "rate_limit": {"enabled": bool(limiter), "rate_per_second": rate},
        "mode": "async" if async_mode else "sync",
        "active": active,
    }


class CmsDetect(ToolBase):
    def meta(self) -> ToolMeta:
        return ToolMeta(
            name="cms_detect",
            description="Detect CMS/framework technologies from passive signatures and optional bounded active probes (droopescan-inspired)",
            input_types=["url", "domain"],
            category="web",
            mode="passive",
            credit_cost=10,
        )

    def execute(self, target: str, flags: list[str] | None = None)-> ToolResult:
        flags = ToolBase.normalize_flags(flags)
        active = "--active" in flags
        targets_flag = next((f.split("=", 1)[1] for f in flags if f.startswith("--targets=")), None)
        rate = float(next((f.split("=", 1)[1] for f in flags if f.startswith("--rate=")), "0") or 0)
        checkpoint_id = next((f.split("=", 1)[1] for f in flags if f.startswith("--checkpoint=")), None)
        async_mode = "--async" in flags
        concurrency = int(next((f.split("=", 1)[1] for f in flags if f.startswith("--concurrency=")), "4") or 4)
        store = StateStore() if checkpoint_id else None
        if targets_flag:
            targets = [t for t in targets_flag.split(",") if t.strip()]
            res = detect_cms_many(targets, fetch=None, active=active, rate=rate, checkpoint_id=checkpoint_id, store=store, async_mode=async_mode, concurrency=concurrency)
            detected = sum(1 for r in res["results"] if r.get("cms"))
            findings = [c for r in res["results"] for c in (r.get("cms") or [])]
            return ToolResult(
                score=min(detected * 20, 100),
                flags=(["cms_detected"] if detected else ["no_cms_detected"]) + (["active"] if active else []),
                data=res,
                report={"findings": findings[:200]},
            )
        res = detect_cms(target, active=active)
        return ToolResult(
            score=min(res["count"] * 20, 100),
            flags=(["cms_detected"] if res["cms"] else ["no_cms_detected"]) + (["active"] if active else []),
            data=res,
            report={"findings": res["cms"]},
        )


if __name__ == "__main__":  # pragma: no cover
    CmsDetect().main()
