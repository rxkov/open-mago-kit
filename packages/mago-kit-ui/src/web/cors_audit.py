"""Native CORS misconfiguration audit (Corsy-inspired checks, safe defaults).

Passive by default; optional active mode probes common origin-bypass patterns.
"""
from __future__ import annotations

from collections.abc import Callable
from typing import Any
from urllib.parse import urlparse

from core.async_exec import gather_limited, run_async
from core.contracts import ToolBase, ToolMeta, ToolResult
from core.http.client import HTTPClient
from core.rate_limit import RateLimiter
from core.store import StateStore

FetchFn = Callable[..., Any]


def _default_fetch(url: str, headers: dict[str, str] | None = None, timeout: int = 10):
    return HTTPClient(timeout=timeout, user_agent="mago-kit/0.1").request_raw("GET", url, headers=headers or {}, allow_redirects=True)


def _resp_headers(resp: Any) -> dict[str, str]:
    return {str(k).lower(): str(v) for k, v in (getattr(resp, "headers", {}) or {}).items()}


def _analyze(aco: str, acc: str, sent_origin: str) -> list[dict[str, Any]]:
    findings: list[dict[str, Any]] = []
    acc_bool = acc.lower() == "true"
    if aco == "*" and acc_bool:
        findings.append({"code": "cors.wildcard_credentials", "severity": "high", "detail": "ACAO=* with credentials=true"})
    elif aco == "*":
        findings.append({"code": "cors.wildcard", "severity": "medium", "detail": "Wildcard ACAO"})
    if aco == "null":
        sev = "high" if acc_bool else "medium"
        findings.append({"code": "cors.null_origin", "severity": sev, "detail": "Null origin allowed"})
    if aco and sent_origin and aco == sent_origin and sent_origin != "https://evil.example":
        # reflected origin (active probes)
        sev = "high" if acc_bool else "medium"
        findings.append({"code": "cors.origin_reflected", "severity": sev, "detail": f"Origin reflected: {sent_origin}"})
    elif aco == sent_origin == "https://evil.example":
        sev = "high" if acc_bool else "medium"
        findings.append({"code": "cors.reflect_origin", "severity": sev, "detail": f"Origin reflected: {sent_origin}"})
    if acc_bool and not aco:
        findings.append({"code": "cors.credentials_no_origin", "severity": "low", "detail": "Credentials allowed without ACAO"})
    return findings


def audit_cors(
    url: str,
    fetch: FetchFn | None = None,
    origin: str = "https://evil.example",
    active: bool = False,
    *,
    rate: float = 0.0,
    checkpoint_id: str | None = None,
    store: StateStore | None = None,
    async_mode: bool = False,
    concurrency: int = 6,
) -> dict[str, Any]:
    fetch = fetch or _default_fetch
    limiter = RateLimiter(rate) if rate and rate > 0 else None
    if limiter is not None:
        limiter.wait()
    resp = fetch(url, headers={"Origin": origin}, timeout=10)
    h = _resp_headers(resp)
    aco = h.get("access-control-allow-origin", "")
    acc = h.get("access-control-allow-credentials", "")
    findings = _analyze(aco, acc, origin)

    parsed = urlparse(url)
    root = parsed.hostname or ""
    scheme = parsed.scheme or "https"
    tested: list[str] = []
    resumed = False

    if active and root:
        # probe origins must be attacker-controllable (not subdomains of the target)
        parts = root.split(".")
        # pre-domain: register a domain that contains the target name (e.g. evilexample.com for example.com)
        apex = ".".join(parts[-2:]) if len(parts) >= 2 else root
        pre_domain = f"{scheme}://evil{apex}" if apex != root else ""
        # unescaped dot: register a domain that differs by one char (e.g. examplexcom lookalike) - only when plausible
        unescaped = f"{scheme}://{root.replace('.', 'x', 1)}" if root.count('.') == 1 else ""
        probes: list[tuple[str, str, str]] = [
            ("cors.post_domain_wildcard", f"{scheme}://{root}.evil.example", "Post-domain wildcard (attacker-controlled suffix domain)"),
            ("cors.pre_domain_wildcard", pre_domain, "Pre-domain wildcard (attacker-controlled lookalike domain)"),
            ("cors.null_origin", "null", "Null origin allowed"),
            ("cors.unescaped_regex", unescaped, "Unescaped dot regex (attacker-controlled lookalike domain)"),
            ("cors.http_origin", f"http://{root}", "HTTP origin allowed on HTTPS target" if scheme == "https" else ""),
            ("cors.underscore", f"{scheme}://{root}_.evil.example", "Underscore parser confusion (attacker-controlled suffix domain)"),
        ]
        probes = [(c, o, d) for c, o, d in probes if o]
        seen_codes = {f["code"] for f in findings}

        if checkpoint_id and store is not None:
            state = store.get(checkpoint_id, "cors_audit", default={})
            if isinstance(state, dict) and state.get("target") == url:
                tested = list(state.get("tested", []))
                # merge stored findings
                for sf in state.get("findings", []):
                    k = (sf.get("code"), sf.get("detail"))
                    if k not in {(f.get("code"), f.get("detail")) for f in findings}:
                        findings.append(sf)
                        seen_codes.add(sf.get("code"))
                resumed = bool(tested)
            store.start_run(checkpoint_id, target=url, tool="cors_audit", meta={"active": active})

        def persist() -> None:
            if checkpoint_id and store is not None:
                store.set(checkpoint_id, "cors_audit", {"target": url, "tested": tested, "findings": findings})

        def probe(item: tuple[str, str, str]):
            code, probe_origin, detail = item
            if limiter is not None:
                limiter.wait()
            try:
                r = fetch(url, headers={"Origin": probe_origin}, timeout=10)
                rh = _resp_headers(r)
                raco = rh.get("access-control-allow-origin", "")
                racc = rh.get("access-control-allow-credentials", "").lower()
                if raco == probe_origin or (probe_origin == "null" and raco == "null"):
                    sev = "high" if racc == "true" else "medium"
                    return probe_origin, {"code": code, "severity": sev, "detail": f"{detail}: {probe_origin}", "acao": raco, "acac": racc}
            except Exception:
                return probe_origin, None
            return probe_origin, None

        pending = [p for p in probes if p[1] not in tested]
        persist()
        if async_mode and pending:
            async def worker(item: tuple[str, str, str]):
                return await __import__("asyncio").to_thread(probe, item)
            rows = run_async(gather_limited(pending, worker, limit=max(1, concurrency), return_exceptions=True))
            for row in rows:
                if isinstance(row, Exception):
                    continue
                origin_name, finding = row
                tested.append(origin_name)
                if finding and finding["code"] not in seen_codes:
                    findings.append(finding)
                    seen_codes.add(finding["code"])
                persist()
        else:
            for item in pending:
                origin_name, finding = probe(item)
                tested.append(origin_name)
                if finding and finding["code"] not in seen_codes:
                    findings.append(finding)
                    seen_codes.add(finding["code"])
                persist()

        if checkpoint_id and store is not None:
            store.finish_run(checkpoint_id, status="done")
            persist()

    allow_headers = [
        "access-control-allow-origin",
        "access-control-allow-credentials",
        "access-control-allow-methods",
        "access-control-allow-headers",
    ]
    # dedupe
    uniq = []
    seen = set()
    for f in findings:
        k = (f["code"], f.get("detail"))
        if k in seen:
            continue
        seen.add(k)
        uniq.append(f)
    return {
        "target": url,
        "origin": origin,
        "active": active,
        "headers": {k: h[k] for k in allow_headers if k in h},
        "findings": uniq,
        "ok": not any(f["severity"] in {"high", "critical"} for f in uniq),
        "checkpoint_id": checkpoint_id,
        "resumed": resumed,
        "rate_limit": {"enabled": bool(limiter), "rate_per_second": rate},
        "mode": "async" if async_mode else "sync",
    }


class CORSAudit(ToolBase):
    def meta(self) -> ToolMeta:
        return ToolMeta(
            name="cors_audit",
            description="Audit CORS headers for misconfigurations (Corsy-inspired, active optional)",
            input_types=["url"],
            category="web",
            mode="passive",
            credit_cost=8,
        )

    def execute(self, target: str, flags: list[str] | None = None) -> ToolResult:
        flags = ToolBase.normalize_flags(flags)
        active = "--active" in flags
        if not target.startswith(("http://", "https://")):
            target = "https://" + target
        rate = float(next((f.split("=", 1)[1] for f in flags if f.startswith("--rate=")), "0"))
        checkpoint_id = next((f.split("=", 1)[1] for f in flags if f.startswith("--checkpoint=")), None)
        async_mode = "--async" in flags
        concurrency = int(next((f.split("=", 1)[1] for f in flags if f.startswith("--concurrency=")), "6"))
        store = StateStore() if checkpoint_id else None
        res = audit_cors(target, active=active, rate=rate, checkpoint_id=checkpoint_id, store=store, async_mode=async_mode, concurrency=concurrency)
        score = 100 if res["ok"] else max(0, 100 - 25 * len(res["findings"]))
        return ToolResult(score=score, flags=["cors_audit"] + (["active"] if active else []), data=res, report={"findings": res["findings"]})


if __name__ == "__main__":  # pragma: no cover
    CORSAudit().main()
