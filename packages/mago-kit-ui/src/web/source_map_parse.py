"""Native source map parser (JSON .map) for discovery/analysis."""
from __future__ import annotations

import asyncio
import json
from collections.abc import Callable
from pathlib import Path
from typing import Any

from core.async_exec import gather_limited, run_async
from core.contracts import ToolBase, ToolMeta, ToolResult
from core.http.client import HTTPClient
from core.rate_limit import RateLimiter
from core.store import StateStore

FetchFn = Callable[..., Any]


def _default_fetch(url: str, timeout: int = 10):
    return HTTPClient(timeout=timeout, user_agent="mago-kit/0.1").request_raw("GET", url)


def parse_source_map(text: str) -> dict[str, Any]:
    data = json.loads(text)
    if not isinstance(data, dict):
        raise ValueError("source map must be a JSON object")
    sources = data.get("sources") if isinstance(data.get("sources"), list) else []
    sources_content = data.get("sourcesContent") if isinstance(data.get("sourcesContent"), list) else []
    names = data.get("names") if isinstance(data.get("names"), list) else []
    mappings = data.get("mappings") if isinstance(data.get("mappings"), str) else ""
    file = data.get("file")
    version = data.get("version")
    source_root = data.get("sourceRoot")
    norm_sources = [str(s) for s in sources if isinstance(s, (str, int, float))]
    exposed = []
    for s in norm_sources:
        if s.startswith(("webpack://", "turbopack://", "app://", "src/", "./", "../", "/")) or ".." in s:
            exposed.append(s)
    return {
        "valid": True,
        "version": version,
        "file": file,
        "source_root": source_root,
        "source_count": len(norm_sources),
        "sources": norm_sources[:200],
        "sources_content_count": len(sources_content),
        "has_sources_content": bool(sources_content),
        "names_count": len(names),
        "has_mappings": bool(mappings),
        "mappings_length": len(mappings),
        "exposed_paths": exposed[:200],
        "exposed_path_count": len(exposed),
    }


def _load_one(target: str, *, fetch: FetchFn | None = None) -> dict[str, Any]:
    raw = target
    source = target
    p = Path(target).expanduser()
    if p.exists() and p.is_file():
        raw = p.read_text(encoding="utf-8", errors="replace")
        source = str(p)
    elif target.startswith(("http://", "https://")):
        fetch = fetch or _default_fetch
        r = fetch(target, timeout=10)
        raw = getattr(r, "text", "") or ""
        source = target
    res = parse_source_map(raw)
    res["source"] = source
    return res


def parse_source_maps_many(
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
    norm_targets = [t.strip() for t in targets if t and t.strip()]
    results: list[dict[str, Any]] = []
    tested: set[str] = set()
    resumed = False

    if checkpoint_id and store is not None:
        state = store.get(checkpoint_id, "source_map_parse", default={})
        if isinstance(state, dict):
            tested = set(state.get("tested", []))
            results = list(state.get("results", []))
            resumed = bool(tested)
        store.start_run(checkpoint_id, target=",".join(norm_targets[:5]), tool="source_map_parse", meta={"count": len(norm_targets)})

    def persist() -> None:
        if checkpoint_id and store is not None:
            store.set(checkpoint_id, "source_map_parse", {"tested": sorted(tested), "results": results, "targets": norm_targets})

    def probe(t: str) -> tuple[str, dict[str, Any]]:
        if limiter is not None:
            limiter.wait()
        try:
            return t, _load_one(t, fetch=fetch)
        except Exception as e:
            return t, {"valid": False, "source": t, "error": str(e)[:200]}

    pending = [t for t in norm_targets if t not in tested]
    persist()

    if async_mode and pending:
        async def worker(t: str):
            return await asyncio.to_thread(probe, t)
        rows = run_async(gather_limited(pending, worker, limit=max(1, concurrency), return_exceptions=True))
        for row in rows:
            if isinstance(row, Exception):
                continue
            t, item = row
            tested.add(t)
            results.append(item)
            persist()
    else:
        for t in pending:
            name, item = probe(t)
            tested.add(name)
            results.append(item)
            persist()

    if checkpoint_id and store is not None:
        store.finish_run(checkpoint_id, status="done")
        persist()

    ok = [r for r in results if r.get("valid")]
    return {
        "targets": norm_targets,
        "results": results,
        "count": len(results),
        "valid_count": len(ok),
        "checkpoint_id": checkpoint_id,
        "resumed": resumed,
        "rate_limit": {"enabled": bool(limiter), "rate_per_second": rate},
        "mode": "async" if async_mode else "sync",
    }


class SourceMapParse(ToolBase):
    def meta(self) -> ToolMeta:
        return ToolMeta(
            name="source_map_parse",
            description="Parse JavaScript source map (.map JSON) and summarize sources/mappings/content (bulk+checkpoint)",
            input_types=["path", "file", "url", "text"],
            category="web",
            mode="passive",
            credit_cost=2,
        )

    def execute(self, target: str, flags: list[str] | None = None) -> ToolResult:
        flags = ToolBase.normalize_flags(flags)
        targets_flag = next((f.split("=", 1)[1] for f in flags if f.startswith("--targets=")), None)
        rate = float(next((f.split("=", 1)[1] for f in flags if f.startswith("--rate=")), "0"))
        checkpoint_id = next((f.split("=", 1)[1] for f in flags if f.startswith("--checkpoint=")), None)
        async_mode = "--async" in flags
        concurrency = int(next((f.split("=", 1)[1] for f in flags if f.startswith("--concurrency=")), "4"))
        store = StateStore() if checkpoint_id else None

        targets: list[str] = []
        p = Path(target)
        if p.exists() and p.is_file() and target.endswith(".txt"):
            targets = [line.strip() for line in p.read_text(encoding="utf-8", errors="replace").splitlines() if line.strip() and not line.startswith("#")]
        elif targets_flag:
            targets = [t.strip() for t in targets_flag.split(",") if t.strip()]
            if target.strip():
                targets.insert(0, target.strip())

        if targets:
            seen: set[str] = set()
            norm: list[str] = []
            for t in targets:
                if t not in seen:
                    seen.add(t)
                    norm.append(t)
            batch = parse_source_maps_many(norm, rate=rate, checkpoint_id=checkpoint_id, store=store, async_mode=async_mode, concurrency=concurrency)
            findings = []
            for r in batch["results"]:
                for s in (r.get("sources") or [])[:10]:
                    findings.append({"source": s, "map": r.get("source")})
            return ToolResult(score=min(sum(int(r.get("source_count", 0)) for r in batch["results"]), 100), flags=["source_map_parse", "bulk"], data=batch, report={"findings": findings})

        try:
            res = _load_one(target)
        except Exception as e:
            return ToolResult(score=0, flags=["source_map_parse"], data={"valid": False, "error": str(e)}, error=str(e))
        findings = [{"source": s} for s in res.get("sources", [])[:50]]
        return ToolResult(score=min(res.get("source_count", 0) + (10 if res.get("has_sources_content") else 0), 100), flags=["source_map_parse"], data=res, report={"findings": findings})


if __name__ == "__main__":  # pragma: no cover
    SourceMapParse().main()
