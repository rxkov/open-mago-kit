"""web_fuzzer — Web content discovery — hidden endpoints, config files, admin panels."""
from __future__ import annotations

import concurrent.futures
from collections.abc import Callable
from pathlib import Path
from typing import Any

from core.async_exec import gather_limited, run_async
from core.contracts import ToolBase, ToolMeta, ToolResult
from core.http.client import HTTPClient
from core.rate_limit import RateLimiter
from core.store import StateStore

FetchFn = Callable[..., Any]

COMMON_PATHS = [
    ".git/HEAD", ".git/config", ".env", ".env.backup", "robots.txt", "sitemap.xml",
    "wp-admin/", "wp-config.php", "admin/", "administrator/", "phpmyadmin/",
    "config.php", "configuration.php", "backup.sql", "database.sql", "dump.sql",
    "api/", "api/v1/", "api/v2/", "swagger.json", "openapi.json", "openapi.yaml",
    ".DS_Store", "web.config", "config.yml", "config.yaml", "settings.py",
    "phpinfo.php", "info.php", "test.php", "shell.php", "upload.php",
    ".well-known/security.txt", "crossdomain.xml", "clientaccesspolicy.xml",
    "server-status", "server-info", "/actuator", "/actuator/health", "/actuator/env",
    "/graphql", "/graphiql", "/v1/", "/v2/", "/console", "/.well-known/",
]


def _probe_paths(
    base: str,
    paths: list[str],
    threads: int = 10,
    timeout: int = 8,
    allowed: set[int] | None = None,
    *,
    fetch: FetchFn | None = None,
    rate: float = 0.0,
    checkpoint_id: str | None = None,
    store: StateStore | None = None,
    async_mode: bool = False,
) -> dict[str, Any]:
    allowed_codes = allowed or {200, 201, 301, 302, 403, 500}
    client = HTTPClient(timeout=timeout, user_agent='spy-webfuzzer/1.0')
    limiter = RateLimiter(rate) if rate and rate > 0 else None
    results: list[dict[str, Any]] = []
    probed: set[str] = set()
    resumed = False

    if checkpoint_id and store is not None:
        state = store.get(checkpoint_id, "web_fuzzer", default={})
        if isinstance(state, dict) and state.get("target") == base:
            probed = set(state.get("probed", []))
            results = list(state.get("results", []))
            resumed = bool(probed)
        store.start_run(checkpoint_id, target=base, tool="web_fuzzer", meta={"total": len(paths)})

    def persist() -> None:
        if checkpoint_id and store is not None:
            store.set(checkpoint_id, "web_fuzzer", {
                "target": base,
                "probed": sorted(probed),
                "results": results,
                "total": len(paths),
            })

    def probe(path: str) -> tuple[str, dict[str, Any] | None]:
        if limiter is not None:
            limiter.wait()
        url = base.rstrip("/") + "/" + path.lstrip("/")
        try:
            resp = fetch(url, timeout=timeout, allow_redirects=False) if fetch else client.request('GET', url, timeout=timeout, allow_redirects=False, raise_for_status=False)
            status = int(getattr(resp, "status_code", 0) or 0)
            if status in allowed_codes:
                content = getattr(resp, "content", None)
                if content is None:
                    content = (getattr(resp, "text", "") or "").encode("utf-8", errors="replace")
                return path, {"url": url, "status": status, "length": len(content or b""), "interesting": status in (200, 403, 500)}
        except Exception:
            return path, None
        return path, None

    pending = [p for p in paths if p not in probed]
    persist()

    if async_mode and pending:
        async def worker(path: str):
            return await __import__("asyncio").to_thread(probe, path)
        rows = run_async(gather_limited(pending, worker, limit=max(1, threads), return_exceptions=True))
        for item in rows:
            if isinstance(item, Exception):
                continue
            path, row = item
            probed.add(path)
            if row:
                results.append(row)
            persist()
    else:
        with concurrent.futures.ThreadPoolExecutor(max_workers=max(1, threads)) as ex:
            for path, row in ex.map(probe, pending):
                probed.add(path)
                if row:
                    results.append(row)
                persist()

    if checkpoint_id and store is not None:
        store.finish_run(checkpoint_id, status="done")
        persist()
    return {
        "results": results,
        "probed": len(probed),
        "resumed": resumed,
        "checkpoint_id": checkpoint_id,
        "rate_limit": {"enabled": bool(limiter), "rate_per_second": rate},
        "mode": "async" if async_mode else "sync",
    }


class WebFuzzer(ToolBase):
    def meta(self) -> ToolMeta:
        return ToolMeta(
            name="web_fuzzer",
            description="Web content discovery — hidden endpoints, config files, admin panels",
            input_types=["url", "domain"],
            category="web",
            mode="active",
            credit_cost=40,
        )

    def execute(self, target: str, flags: list[str] | None = None) -> ToolResult:
        flags = ToolBase.normalize_flags(flags)
        wordlist_path = next((f.split("=", 1)[1] for f in flags if f.startswith("--wordlist=")), None)
        threads = int(next((f.split("=", 1)[1] for f in flags if f.startswith("--threads=")), 10))
        timeout = int(next((f.split("=", 1)[1] for f in flags if f.startswith("--timeout=")), 8))
        sc_flag = next((f.split("=", 1)[1] for f in flags if f.startswith("--status-codes=")), None)
        allowed = {int(c) for c in sc_flag.split(",")} if sc_flag else None
        rate = float(next((f.split("=", 1)[1] for f in flags if f.startswith("--rate=")), "0"))
        checkpoint_id = next((f.split("=", 1)[1] for f in flags if f.startswith("--checkpoint=")), None)
        async_mode = "--async" in flags

        if not target.startswith(("http://", "https://")):
            target = f"https://{target}"

        paths = list(COMMON_PATHS)
        if wordlist_path:
            wl = Path(wordlist_path)
            if wl.exists():
                paths.extend(wl.read_text().splitlines()[:2000])

        store = StateStore() if checkpoint_id else None
        out = _probe_paths(target, paths, threads=threads, timeout=timeout, allowed=allowed, rate=rate, checkpoint_id=checkpoint_id, store=store, async_mode=async_mode)
        results = out["results"]
        interesting = [r for r in results if r.get("interesting")]
        score = min(len(interesting) * 5, 100)
        return ToolResult(score=score, data={"target": target, "found": len(results), "interesting": interesting, "all": results, "probed": out["probed"], "resumed": out["resumed"], "checkpoint_id": checkpoint_id})
