"""Backup/sensitive file discovery (dirsearch/gobuster-inspired, bounded).

Probes common backup/config/dump paths and optional extension variants.
Active but bounded, fetch-injectable.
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

# (path, severity, description)
PATHS: list[tuple[str, str, str]] = [
    ("/.env", "high", "Environment file"),
    ("/.env.bak", "high", "Environment backup"),
    ("/.git/config", "high", "Git config exposure"),
    ("/backup.zip", "high", "Backup archive"),
    ("/backup.tar.gz", "high", "Backup archive"),
    ("/db.sql", "high", "Database dump"),
    ("/dump.sql", "high", "Database dump"),
    ("/config.php.bak", "high", "PHP config backup"),
    ("/wp-config.php.bak", "high", "WordPress config backup"),
    ("/.DS_Store", "low", "DS_Store metadata"),
    ("/web.config.bak", "medium", "Web config backup"),
    ("/server-status", "medium", "Server status endpoint"),
    ("/phpinfo.php", "medium", "phpinfo exposure"),
    ("/.htpasswd", "high", "htpasswd file"),
    ("/.htaccess.bak", "medium", "htaccess backup"),
    ("/composer.lock", "low", "Composer lockfile"),
    ("/package-lock.json", "low", "NPM lockfile"),
    ("/yarn.lock", "low", "Yarn lockfile"),
]

EXT_VARIANTS = [".bak", ".old", ".swp", "~", ".copy", ".orig", ".tmp", ".zip", ".tar.gz"]


def _default_fetch(url: str, timeout: int = 10):
    return HTTPClient(timeout=timeout, user_agent='mago-kit/0.1').request('GET', url, allow_redirects=False, raise_for_status=False)


def _is_interesting(path: str, status: int, content: bytes, text: str, ct: str) -> bool:
    if status != 200 or len(content) < 8:
        return False
    return not (path.endswith((".zip", ".tar.gz", ".sql", ".bak", ".old", ".orig", ".tmp", ".copy", "~")) and "text/html" in ct and "<html" in text.lower())


def _soft404_baseline(base: str, fetch: FetchFn) -> dict[str, Any] | None:
    # SPA/catch-all apps often return 200 HTML for any path. Probe a random
    # nonexistent path so we can suppress those false positives.
    url = base + "/__mago_probe_9f3d2c_not_found__"
    try:
        r = fetch(url, timeout=10)
        status = int(getattr(r, "status_code", 0) or 0)
        text = getattr(r, "text", "") or ""
        content = getattr(r, "content", None) or text.encode("utf-8", errors="replace")
        ct = str((getattr(r, "headers", {}) or {}).get("Content-Type", "")).lower()
        return {"status": status, "size": len(content), "ct": ct, "prefix": text[:200]}
    except Exception:
        return None


def _looks_like_soft404(status: int, content: bytes, text: str, ct: str, baseline: dict[str, Any] | None) -> bool:
    if not baseline or status != 200:
        return False
    if baseline.get("status") != 200:
        return False
    same_ct = (ct.split(";")[0].strip() == str(baseline.get("ct", "")).split(";")[0].strip())
    same_size = len(content) == int(baseline.get("size", -1))
    same_prefix = text[:200] == str(baseline.get("prefix", ""))
    # Strong match: identical body prefix/size/content-type on a 200 response.
    if same_prefix and same_ct:
        return True
    if same_size and same_ct and "text/html" in ct:
        return True
    return False


def discover_backups(
    target: str,
    fetch: FetchFn | None = None,
    limit: int = 20,
    variant_paths: list[str] | None = None,
    *,
    rate: float = 0.0,
    checkpoint_id: str | None = None,
    store: StateStore | None = None,
    async_mode: bool = False,
    concurrency: int = 10,
) -> dict[str, Any]:
    fetch = fetch or _default_fetch
    base = target.rstrip("/")
    if not base.startswith(("http://", "https://")):
        base = "https://" + base
    limiter = RateLimiter(rate) if rate and rate > 0 else None
    findings: list[dict[str, Any]] = []
    tested: set[str] = set()
    resumed = False
    baseline = _soft404_baseline(base, fetch)

    items: list[tuple[str, str, str]] = list(PATHS[: max(1, min(limit, 50))])
    if variant_paths:
        for pth in variant_paths[:20]:
            pth = "/" + pth.lstrip("/")
            for ext in EXT_VARIANTS:
                items.append((pth + ext, "high", f"Backup variant of {pth}"))
    # dedupe by path preserving order
    seen_items: set[str] = set()
    deduped: list[tuple[str, str, str]] = []
    for it in items:
        if it[0] in seen_items:
            continue
        seen_items.add(it[0])
        deduped.append(it)
    items = deduped[:200]

    if checkpoint_id and store is not None:
        state = store.get(checkpoint_id, "backup_discover", default={})
        if isinstance(state, dict) and state.get("target") == base:
            tested = set(state.get("tested", []))
            findings = list(state.get("findings", []))
            resumed = bool(tested)
        store.start_run(checkpoint_id, target=base, tool="backup_discover", meta={"total": len(items)})

    def persist() -> None:
        if checkpoint_id and store is not None:
            store.set(checkpoint_id, "backup_discover", {"target": base, "tested": sorted(tested), "findings": findings, "total": len(items)})

    def probe(item: tuple[str, str, str]):
        path, severity, desc = item
        if limiter is not None:
            limiter.wait()
        url = base + path
        try:
            r = fetch(url, timeout=10)
            status = int(getattr(r, "status_code", 0) or 0)
            text = getattr(r, "text", "") or ""
            content = getattr(r, "content", None) or text.encode("utf-8", errors="replace")
            ct = str((getattr(r, "headers", {}) or {}).get("Content-Type", "")).lower()
            if not _is_interesting(path, status, content, text, ct):
                return path, None
            if _looks_like_soft404(status, content, text, ct, baseline):
                return path, None
            return path, {"path": path, "url": url, "status": status, "severity": severity, "description": desc, "size": len(content), "content_type": ct}
        except Exception:
            return path, None

    pending = [it for it in items if it[0] not in tested]
    persist()

    if async_mode and pending:
        async def worker(item: tuple[str, str, str]):
            return await __import__("asyncio").to_thread(probe, item)
        rows = run_async(gather_limited(pending, worker, limit=max(1, concurrency), return_exceptions=True))
        for row in rows:
            if isinstance(row, Exception):
                continue
            path, finding = row
            tested.add(path)
            if finding:
                findings.append(finding)
            persist()
    else:
        # preserve simple sequential behavior for small default runs; use threads only when larger
        if len(pending) > 10:
            with ThreadPoolExecutor(max_workers=max(1, concurrency)) as ex:
                futs = [ex.submit(probe, it) for it in pending]
                for fut in as_completed(futs):
                    path, finding = fut.result()
                    tested.add(path)
                    if finding:
                        findings.append(finding)
                    persist()
        else:
            for item in pending:
                path, finding = probe(item)
                tested.add(path)
                if finding:
                    findings.append(finding)
                persist()

    findings.sort(key=lambda x: x["path"])
    if checkpoint_id and store is not None:
        store.finish_run(checkpoint_id, status="done")
        persist()
    return {"target": base, "findings": findings, "count": len(findings), "checkpoint_id": checkpoint_id, "resumed": resumed, "rate_limit": {"enabled": bool(limiter), "rate_per_second": rate}, "mode": "async" if async_mode else "sync"}


# Compatibility alias for backup_finder consolidation
def find_backups(target: str, paths: list[str] | None = None, fetch: FetchFn | None = None) -> dict[str, Any]:
    paths = paths or ["index.php", "config.php", "wp-config.php", ".env", "config.yml", "settings.py"]
    return discover_backups(target, fetch=fetch, limit=0, variant_paths=paths)


class BackupDiscover(ToolBase):
    def meta(self) -> ToolMeta:
        return ToolMeta(name="backup_discover", description="Probe common backup/config/dump file exposures and variants (bounded)", input_types=["url", "domain"], category="web", mode="active", credit_cost=10)

    def execute(self, target: str, flags: list[str] | None = None) -> ToolResult:
        flags = ToolBase.normalize_flags(flags)
        limit = int(next((f.split("=", 1)[1] for f in flags if f.startswith("--limit=")), "20"))
        variants = next((f.split("=", 1)[1].split(",") for f in flags if f.startswith("--variants=")), None)
        rate = float(next((f.split("=", 1)[1] for f in flags if f.startswith("--rate=")), "0"))
        checkpoint_id = next((f.split("=", 1)[1] for f in flags if f.startswith("--checkpoint=")), None)
        async_mode = "--async" in flags
        concurrency = int(next((f.split("=", 1)[1] for f in flags if f.startswith("--concurrency=")), "10"))
        store = StateStore() if checkpoint_id else None
        res = discover_backups(target, limit=limit, variant_paths=variants, rate=rate, checkpoint_id=checkpoint_id, store=store, async_mode=async_mode, concurrency=concurrency)
        return ToolResult(score=min(res["count"] * 15, 100), flags=["backup_discover"], data=res, report={"findings": res["findings"]})


if __name__ == "__main__":  # pragma: no cover
    BackupDiscover().main()
