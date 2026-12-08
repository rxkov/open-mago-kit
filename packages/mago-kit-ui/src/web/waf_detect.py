"""Native WAF detection (inspired by wafw00f/WhatWaf patterns, implemented natively).

Passive/low-impact detection using response headers, cookies, status codes, and body signatures.
No exploit payloads are sent by default.
"""
from __future__ import annotations

from collections.abc import Callable
from typing import Any

from core.async_exec import gather_limited, run_async
from core.contracts import ToolBase, ToolMeta, ToolResult
from core.http.client import HTTPClient
from core.rate_limit import RateLimiter
from core.store import StateStore

FetchFn = Callable[..., Any]

# Signature format: (name, predicate(headers_lower, body, status, cookies_lower))
_SIGNATURES: list[tuple[str, Callable[[dict[str, str], str, int, dict[str, str]], bool]]] = [
    ("Cloudflare", lambda h, b, s, c: "cf-ray" in h or "cloudflare" in h.get("server", "") or "__cfduid" in c or "cf-mitigated" in h or "cloudflare" in b.lower()),
    ("AWS WAF", lambda h, b, s, c: "awswaf" in " ".join(c.keys()).lower() or ("x-amzn-requestid" in h and ("awswaf" in b.lower() or h.get("server", "") == "awselb/2.0"))),
    ("AWS ELB/ALB", lambda h, b, s, c: h.get("server", "") in {"awselb/2.0", "awselb/3.0"}),
    ("Akamai", lambda h, b, s, c: "akamai" in h.get("server", "") or any(k.startswith("akamai-") for k in h) or "akamaighost" in b.lower()),
    ("Fastly", lambda h, b, s, c: "fastly" in h.get("server", "") or ("x-served-by" in h and "cache-" in h.get("x-served-by", "")) or "fastly" in h.get("via", "").lower()),
    ("Imperva/Incapsula", lambda h, b, s, c: "incap_ses" in " ".join(c.keys()) or "visid_incap" in " ".join(c.keys()) or "x-iinfo" in h or "incapsula" in b.lower()),
    ("Sucuri", lambda h, b, s, c: "x-sucuri-id" in h or "x-sucuri-cache" in h or "sucuri" in h.get("server", "").lower() or "sucuri cloudproxy" in b.lower()),
    ("ModSecurity", lambda h, b, s, c: "mod_security" in h.get("server", "").lower() or "modsecurity" in b.lower() or "naxsi" in h.get("server", "").lower()),
    ("F5 BIG-IP ASM", lambda h, b, s, c: any(k.startswith("x-wa-") for k in h) or "bigip" in " ".join(c.keys()).lower() or "the requested url was rejected" in b.lower()),
    ("Barracuda", lambda h, b, s, c: "barra_counter_session" in " ".join(c.keys()) or "barracuda" in b.lower()),
    ("Citrix NetScaler", lambda h, b, s, c: "ns_af" in " ".join(c.keys()) or "citrix_ns_id" in " ".join(c.keys()) or "netscaler" in h.get("server", "").lower()),
    ("FortiWeb", lambda h, b, s, c: "fortiwafsid" in " ".join(c.keys()) or "fortiweb" in b.lower()),
    ("Wallarm", lambda h, b, s, c: h.get("server", "").lower() == "nginx-wallarm" or "wallarm" in b.lower()),
    ("Azure Front Door/WAF", lambda h, b, s, c: "x-azure-ref" in h or "x-fd-int-roxy-purgeid" in h or "afd" in h.get("server", "").lower()),
    ("CloudFront", lambda h, b, s, c: "x-amz-cf-id" in h or "cloudfront" in h.get("via", "").lower() or "cloudfront" in h.get("server", "").lower()),
    ("DataDome", lambda h, b, s, c: "datadome" in " ".join(c.keys()) or "x-datadome" in h or "datadome" in b.lower()),
    ("PerimeterX", lambda h, b, s, c: "_px" in " ".join(c.keys()) or "x-px-" in " ".join(h.keys()) or "perimeterx" in b.lower()),
    ("Wordfence", lambda h, b, s, c: "wordfence" in b.lower() or "wfwaf-authcookie" in " ".join(c.keys())),
    ("Varnish", lambda h, b, s, c: "varnish" in h.get("server", "").lower() or "x-varnish" in h),
    ("Nginx generic WAF block", lambda h, b, s, c: s in {403, 406, 501} and "nginx" in h.get("server", "").lower() and ("request rejected" in b.lower() or "access denied" in b.lower())),
]


def _default_fetch(url: str, timeout: int = 10, allow_redirects: bool = True):
    return HTTPClient(timeout=timeout, user_agent="mago-kit/0.1").request_raw("GET", url, allow_redirects=allow_redirects)


def _cookies_to_dict(resp: Any) -> dict[str, str]:
    cookies = {}
    jar = getattr(resp, "cookies", None)
    if jar is None:
        return cookies
    try:
        for c in jar:
            cookies[str(getattr(c, "name", "")).lower()] = str(getattr(c, "value", ""))
    except Exception:
        # requests.cookies.RequestsCookieJar behaves like dict too
        try:
            for k, v in jar.items():
                cookies[str(k).lower()] = str(v)
        except Exception:
            pass
    return cookies


def detect_waf(target: str, fetch: FetchFn | None = None, timeout: int = 10) -> dict[str, Any]:
    """Detect WAF/CDN protections from a single passive response.

    Returns dict with `wafs`, `evidence`, `target`, `status`.
    """
    fetch = fetch or _default_fetch
    url = target if target.startswith(("http://", "https://")) else "https://" + target
    resp = fetch(url, timeout=timeout, allow_redirects=True)
    headers = {str(k).lower(): str(v) for k, v in (getattr(resp, "headers", {}) or {}).items()}
    body = getattr(resp, "text", "") or ""
    status = int(getattr(resp, "status_code", 0) or 0)
    cookies = _cookies_to_dict(resp)

    wafs: list[dict[str, Any]] = []
    evidence: list[dict[str, Any]] = []
    for name, pred in _SIGNATURES:
        try:
            if pred(headers, body, status, cookies):
                wafs.append({"name": name, "confidence": "medium"})
                evidence.append({"name": name, "status": status, "matched": True})
        except Exception:
            continue

    # Deduplicate by normalized name
    seen = set()
    uniq = []
    for w in wafs:
        key = w["name"].lower()
        if key in seen:
            continue
        seen.add(key)
        uniq.append(w)

    return {
        "target": url,
        "status": status,
        "wafs": uniq,
        "waf_detected": bool(uniq),
        "evidence": evidence,
        "headers_seen": sorted(headers.keys())[:50],
    }


def detect_waf_many(
    targets: list[str],
    *,
    fetch: FetchFn | None = None,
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
        state = store.get(checkpoint_id, "waf_detect", default={})
        if isinstance(state, dict) and state.get("targets") == norm_targets:
            results = list(state.get("results") or [])
            seen = {str(x.get("target")) for x in results if isinstance(x, dict)}
            resumed = bool(results)
        store.start_run(checkpoint_id, target=",".join(norm_targets[:3]), tool="waf_detect", meta={"total": len(norm_targets)})

    def persist() -> None:
        if checkpoint_id and store is not None:
            store.set(checkpoint_id, "waf_detect", {"targets": norm_targets, "results": results, "total": len(norm_targets)})

    def one(target: str) -> dict[str, Any]:
        if limiter is not None:
            limiter.wait()
        try:
            return detect_waf(target, fetch=fetch)
        except Exception as e:
            return {"target": target, "status": 0, "error": str(e)[:200], "wafs": [], "waf_detected": False, "evidence": []}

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
    }


class WafDetect(ToolBase):
    def meta(self) -> ToolMeta:
        return ToolMeta(
            name="waf_detect",
            description="Detect WAF/CDN protections from passive HTTP response signatures",
            input_types=["url", "domain"],
            category="web",
            mode="passive",
            credit_cost=10,
        )

    def execute(self, target: str, flags: list[str] | None = None)-> ToolResult:
        flags = ToolBase.normalize_flags(flags)
        targets_flag = next((f.split("=", 1)[1] for f in flags if f.startswith("--targets=")), None)
        rate = float(next((f.split("=", 1)[1] for f in flags if f.startswith("--rate=")), "0") or 0)
        checkpoint_id = next((f.split("=", 1)[1] for f in flags if f.startswith("--checkpoint=")), None)
        async_mode = "--async" in flags
        concurrency = int(next((f.split("=", 1)[1] for f in flags if f.startswith("--concurrency=")), "4") or 4)
        store = StateStore() if checkpoint_id else None
        if targets_flag:
            targets = [t for t in targets_flag.split(",") if t.strip()]
            res = detect_waf_many(targets, rate=rate, checkpoint_id=checkpoint_id, store=store, async_mode=async_mode, concurrency=concurrency)
            detected = sum(1 for r in res["results"] if r.get("waf_detected"))
            return ToolResult(
                score=min(detected * 100, 100),
                flags=["waf_detected"] if detected else ["no_waf_detected"],
                data=res,
                report={"findings": [w for r in res["results"] for w in (r.get("wafs") or [])]},
            )
        res = detect_waf(target)
        score = 100 if res["waf_detected"] else 0
        return ToolResult(
            score=score,
            flags=["waf_detected"] if res["waf_detected"] else ["no_waf_detected"],
            data=res,
            report={"findings": res["wafs"]},
        )


if __name__ == "__main__":  # pragma: no cover
    WafDetect().main()
