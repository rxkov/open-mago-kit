"""Native directory/content discovery engine (dirsearch-inspired, non-destructive)."""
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

DEFAULT_PATHS = [
    ".git/HEAD", ".env", "robots.txt", "sitemap.xml", "admin", "login", "api", "swagger.json",
    "openapi.json", "server-status", "actuator/health", ".well-known/security.txt", "config.json",
]

DEFAULT_EXTENSIONS = ["", ".php", ".asp", ".aspx", ".jsp", ".html", ".js", ".json", ".bak", ".old"]


def _default_fetch(url: str, timeout: int = 8, allow_redirects: bool = False):
    return HTTPClient(timeout=timeout, user_agent='mago-kit/0.1').request('GET', url, allow_redirects=allow_redirects, raise_for_status=False)


def _expand_paths(paths: list[str], extensions: list[str] | None) -> list[str]:
    if not extensions:
        return ["/" + p.lstrip("/") for p in paths]
    out: list[str] = []
    for p in paths:
        p = p.strip()
        if not p:
            continue
        base = "/" + p.lstrip("/")
        # if path already has extension or ends with / or is a known file, keep as-is
        has_ext = "." in base.rsplit("/", 1)[-1]
        if has_ext or base.endswith("/"):
            out.append(base)
        else:
            for ext in extensions:
                ext = ext if ext == "" or ext.startswith(".") else "." + ext
                out.append(base + ext)
    # dedupe preserve order
    seen = set()
    deduped = []
    for p in out:
        if p not in seen:
            seen.add(p)
            deduped.append(p)
    return deduped


def discover_paths(
    base_url: str,
    paths: list[str] | None = None,
    fetch: FetchFn | None = None,
    threads: int = 10,
    timeout: int = 8,
    extensions: list[str] | None = None,
    include_status: set[int] | None = None,
    exclude_status: set[int] | None = None,
    *,
    rate: float = 0.0,
    checkpoint_id: str | None = None,
    store: StateStore | None = None,
    async_mode: bool = False,
) -> dict[str, Any]:
    fetch = fetch or _default_fetch
    base = base_url.rstrip("/")
    raw_paths = paths or list(DEFAULT_PATHS)
    probes = _expand_paths(raw_paths, extensions)
    default_include = {200, 201, 204, 301, 302, 307, 308, 401, 403, 500}
    include = set(include_status) if include_status else default_include
    exclude = set(exclude_status) if exclude_status else set()
    limiter = RateLimiter(rate) if rate and rate > 0 else None
    found: list[dict[str, Any]] = []
    probed_paths: set[str] = set()
    resumed = False

    if checkpoint_id and store is not None:
        state = store.get(checkpoint_id, "dir_discover", default={})
        if isinstance(state, dict) and state.get("target") == base_url:
            probed_paths = set(state.get("probed_paths", []))
            found = list(state.get("found", []))
            resumed = bool(probed_paths)
        store.start_run(checkpoint_id, target=base_url, tool="dir_discover", meta={"probes_total": len(probes)})

    def persist() -> None:
        if checkpoint_id and store is not None:
            store.set(
                checkpoint_id,
                "dir_discover",
                {
                    "target": base_url,
                    "probed_paths": sorted(probed_paths),
                    "found": found,
                    "probes_total": len(probes),
                },
            )

    def probe(path: str):
        if limiter is not None:
            limiter.wait()
        url = base + path
        try:
            r = fetch(url, timeout=timeout, allow_redirects=False)
            status = int(getattr(r, "status_code", 0) or 0)
            if status in include and status not in exclude:
                return path, {"path": path, "url": url, "status": status, "length": len(getattr(r, "content", b"") or b"")}
        except Exception:
            return path, None
        return path, None

    pending = [p for p in probes if p not in probed_paths]
    persist()

    if async_mode and pending:
        async def worker(path: str):
            return await __import__("asyncio").to_thread(probe, path)

        results = run_async(gather_limited(pending, worker, limit=max(1, threads), return_exceptions=True))
        for item in results:
            if isinstance(item, Exception):
                continue
            path, row = item
            probed_paths.add(path)
            if row:
                found.append(row)
            persist()
    else:
        with ThreadPoolExecutor(max_workers=max(1, threads)) as ex:
            futs = [ex.submit(probe, p) for p in pending]
            for f in as_completed(futs):
                path, row = f.result()
                probed_paths.add(path)
                if row:
                    found.append(row)
                persist()

    found.sort(key=lambda x: (x["path"], x["status"]))
    if checkpoint_id and store is not None:
        store.finish_run(checkpoint_id, status="done")
        persist()
    return {
        "target": base_url,
        "found": found,
        "count": len(found),
        "probed": len(probed_paths),
        "checkpoint_id": checkpoint_id,
        "resumed": resumed,
        "rate_limit": {"enabled": bool(limiter), "rate_per_second": rate},
        "mode": "async" if async_mode else "sync",
    }


class DirDiscover(ToolBase):
    def meta(self) -> ToolMeta:
        return ToolMeta(
            name="dir_discover",
            description="Native directory/content discovery (dirsearch-inspired, extensions/filters)",
            input_types=["url", "domain"],
            category="web",
            mode="active",
            credit_cost=18,
        )

    def execute(self, target: str, flags: list[str] | None = None) -> ToolResult:
        flags = ToolBase.normalize_flags(flags)
        if not target.startswith(("http://", "https://")):
            target = "https://" + target
        wordlist = next((f.split("=", 1)[1] for f in flags if f.startswith("--wordlist=")), None)
        exts_flag = next((f.split("=", 1)[1] for f in flags if f.startswith("--ext=")), None)
        extensions = [e.strip() for e in exts_flag.split(",")] if exts_flag else None
        checkpoint_id = next((f.split("=", 1)[1] for f in flags if f.startswith("--checkpoint=")), None)
        rate = float(next((f.split("=", 1)[1] for f in flags if f.startswith("--rate=")), "0"))
        async_mode = "--async" in flags
        threads = int(next((f.split("=", 1)[1] for f in flags if f.startswith("--threads=")), "10"))
        paths = list(DEFAULT_PATHS)
        if wordlist:
            try:
                from pathlib import Path
                wp = Path(wordlist)
                if wp.exists():
                    paths.extend([line.strip() for line in wp.read_text().splitlines() if line.strip() and not line.startswith("#")][:2000])
            except Exception:
                pass
        store = StateStore() if checkpoint_id else None
        res = discover_paths(target, paths=paths, extensions=extensions, threads=threads, rate=rate, checkpoint_id=checkpoint_id, store=store, async_mode=async_mode)
        score = min(res["count"] * 5, 100)
        return ToolResult(score=score, flags=["dir_discover"], data=res, report={"findings": res["found"]})


if __name__ == "__main__":  # pragma: no cover
    DirDiscover().main()
