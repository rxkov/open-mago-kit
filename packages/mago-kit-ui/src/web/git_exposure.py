"""Detect exposed VCS/config/sourcemap artifacts (git-dumper/sourcemapper-inspired, passive).

Only performs safe GET requests for known paths and checks response signatures.
Does not dump repositories or exploit vulnerabilities.
"""
from __future__ import annotations

from collections.abc import Callable
from concurrent.futures import ThreadPoolExecutor, as_completed
from typing import Any

from core.async_exec import gather_limited, run_async
from core.contracts import ToolBase, ToolMeta, ToolResult
from core.http.client import HTTPClient
from core.rate_limit import RateLimiter
from core.store import StateStore

FetchFn = Callable[..., Any]

SENSITIVE_PATHS = [
    (".git/HEAD", lambda s, b, h: b.startswith("ref: refs/")),
    (".git/config", lambda s, b, h: "[core]" in b and "repositoryformatversion" in b),
    (".git/index", lambda s, b, h: b.startswith("DIRC") or (h.get("content-type", "").startswith("application/octet-stream") and len(b) > 12)),
    (".git/logs/HEAD", lambda s, b, h: " " in b and len(b.splitlines()) >= 1 and any(c in b for c in ["+0000", "0000000"])),
    (".gitignore", lambda s, b, h: len(b.strip()) > 0 and not b.lstrip().startswith("<") and ("\n" in b or b.startswith(".") or b.startswith("*") or "/" in b)),
    (".env", lambda s, b, h: "=" in b and any(k in b.upper() for k in ["KEY", "SECRET", "TOKEN", "PASSWORD", "DB_"])),
    (".env.example", lambda s, b, h: "=" in b),
    ("robots.txt", lambda s, b, h: "user-agent:" in b.lower() or "disallow:" in b.lower()),
    ("sitemap.xml", lambda s, b, h: "<urlset" in b.lower() or "<sitemapindex" in b.lower()),
    ("security.txt", lambda s, b, h: "contact:" in b.lower()),
    (".well-known/security.txt", lambda s, b, h: "contact:" in b.lower()),
    ("swagger.json", lambda s, b, h: '"openapi"' in b.lower() or '"swagger"' in b.lower()),
    ("openapi.json", lambda s, b, h: '"openapi"' in b.lower() or '"swagger"' in b.lower()),
    ("api-docs", lambda s, b, h: "swagger" in b.lower() or "openapi" in b.lower()),
    ("server-status", lambda s, b, h: "apache server status" in b.lower()),
    ("actuator/env", lambda s, b, h: "propertysources" in b.lower() or "activeprofiles" in b.lower()),
    ("actuator/health", lambda s, b, h: '"status"' in b.lower()),
    ("package.json", lambda s, b, h: '"name"' in b and '"dependencies"' in b),
    ("composer.json", lambda s, b, h: '"require"' in b and '"name"' in b),
    ("Dockerfile", lambda s, b, h: b.lower().startswith("from ") or "\nfrom " in b.lower()),
]


def _default_fetch(url: str, timeout: int = 8, allow_redirects: bool = False):
    return HTTPClient(timeout=timeout, user_agent='mago-kit/0.1').request('GET', url, allow_redirects=allow_redirects, raise_for_status=False)


def detect_exposures(
    target: str,
    fetch: FetchFn | None = None,
    threads: int = 8,
    *,
    rate: float = 0.0,
    checkpoint_id: str | None = None,
    store: StateStore | None = None,
    async_mode: bool = False,
) -> dict[str, Any]:
    fetch = fetch or _default_fetch
    base = target.rstrip("/")
    if not base.startswith(("http://", "https://")):
        base = "https://" + base
    limiter = RateLimiter(rate) if rate and rate > 0 else None
    findings: list[dict[str, Any]] = []
    tested: set[str] = set()
    resumed = False

    if checkpoint_id and store is not None:
        state = store.get(checkpoint_id, "git_exposure", default={})
        if isinstance(state, dict) and state.get("target") == base:
            tested = set(state.get("tested", []))
            findings = list(state.get("findings", []))
            resumed = bool(tested)
        store.start_run(checkpoint_id, target=base, tool="git_exposure", meta={"total": len(SENSITIVE_PATHS)})

    def persist() -> None:
        if checkpoint_id and store is not None:
            store.set(checkpoint_id, "git_exposure", {"target": base, "tested": sorted(tested), "findings": findings, "total": len(SENSITIVE_PATHS)})

    def probe(path: str, validator):
        if limiter is not None:
            limiter.wait()
        url = base + "/" + path.lstrip("/")
        try:
            r = fetch(url, timeout=8, allow_redirects=False)
            status = int(getattr(r, "status_code", 0) or 0)
            body = getattr(r, "text", "") or ""
            raw = getattr(r, "content", None) or body.encode("utf-8", errors="replace")
            if raw.startswith(b"DIRC"):
                body = "DIRC" + body
            headers = {str(k).lower(): str(v) for k, v in (getattr(r, "headers", {}) or {}).items()}
            ctype = headers.get("content-type", "")
            if status == 200 and validator(status, body, headers):
                # avoid false positives on custom 404 pages
                if "not found" in body[:200].lower() and path not in ("robots.txt", "security.txt", ".well-known/security.txt"):
                    return path, None
                sev = "high" if path.startswith(".git") or path == ".env" or "actuator/env" in path else "medium"
                return path, {"path": path, "url": url, "status": status, "content_type": ctype, "severity": sev, "evidence": body[:120].replace("\n", " ")}
        except Exception:
            return path, None
        return path, None

    pending = [(p, v) for p, v in SENSITIVE_PATHS if p not in tested]
    persist()
    if async_mode and pending:
        async def worker(item):
            path, validator = item
            return await __import__("asyncio").to_thread(probe, path, validator)
        rows = run_async(gather_limited(pending, worker, limit=max(1, threads), return_exceptions=True))
        for item in rows:
            if isinstance(item, Exception):
                continue
            path, row = item
            tested.add(path)
            if row:
                findings.append(row)
            persist()
    else:
        with ThreadPoolExecutor(max_workers=max(1, threads)) as ex:
            futs = [ex.submit(probe, p, v) for p, v in pending]
            for f in as_completed(futs):
                path, row = f.result()
                tested.add(path)
                if row:
                    findings.append(row)
                persist()

    findings.sort(key=lambda x: ({"high": 0, "medium": 1, "low": 2}.get(x["severity"], 3), x["path"]))
    if checkpoint_id and store is not None:
        store.finish_run(checkpoint_id, status="done")
        persist()
    return {"target": base, "findings": findings, "count": len(findings), "checkpoint_id": checkpoint_id, "resumed": resumed, "rate_limit": {"enabled": bool(limiter), "rate_per_second": rate}, "mode": "async" if async_mode else "sync"}


class GitExposure(ToolBase):
    def meta(self) -> ToolMeta:
        return ToolMeta(
            name="git_exposure",
            description="Detect exposed VCS/config/API docs/sourcemap-adjacent sensitive files",
            input_types=["url", "domain"],
            category="web",
            mode="active",
            credit_cost=12,
        )

    def execute(self, target: str, flags: list[str] | None = None) -> ToolResult:
        flags = ToolBase.normalize_flags(flags)
        rate = float(next((f.split("=", 1)[1] for f in flags if f.startswith("--rate=")), "0"))
        checkpoint_id = next((f.split("=", 1)[1] for f in flags if f.startswith("--checkpoint=")), None)
        async_mode = "--async" in flags
        threads = int(next((f.split("=", 1)[1] for f in flags if f.startswith("--threads=")), "8"))
        store = StateStore() if checkpoint_id else None
        res = detect_exposures(target, threads=threads, rate=rate, checkpoint_id=checkpoint_id, store=store, async_mode=async_mode)
        score = min(res["count"] * 15, 100)
        return ToolResult(score=score, flags=["git_exposure"], data=res, report={"findings": res["findings"]})


if __name__ == "__main__":  # pragma: no cover
    GitExposure().main()
