"""Native TCP port scanner (connect scan)."""
from __future__ import annotations

import socket
from collections.abc import Callable
from concurrent.futures import ThreadPoolExecutor, as_completed
from typing import Any

from core.async_exec import gather_limited, run_async
from core.contracts import ToolBase, ToolMeta, ToolResult
from core.rate_limit import RateLimiter
from core.store import StateStore

Connector = Callable[[str, int, float], tuple[bool, str]]

TOP_PORTS = [21,22,23,25,53,80,110,111,135,139,143,443,445,993,995,1723,3306,3389,5900,8080,8443]


def parse_ports(spec: str) -> list[int]:
    ports: set[int] = set()
    for part in spec.split(","):
        part = part.strip()
        if not part:
            continue
        if "-" in part:
            a,b = part.split("-",1)
            for p in range(int(a), int(b)+1):
                if 1 <= p <= 65535:
                    ports.add(p)
        else:
            p = int(part)
            if 1 <= p <= 65535:
                ports.add(p)
    return sorted(ports)


def _default_connector(host: str, port: int, timeout: float) -> tuple[bool, str]:
    try:
        with socket.create_connection((host, port), timeout=timeout) as s:
            s.settimeout(min(timeout, 1.0))
            try:
                banner = s.recv(128).decode("utf-8", errors="replace").strip()
            except Exception:
                banner = ""
            return True, banner
    except Exception:
        return False, ""


def scan_ports(
    target: str,
    ports: list[int],
    connector: Connector | None = None,
    timeout: float = 1.0,
    workers: int = 100,
    *,
    rate: float = 0.0,
    checkpoint_id: str | None = None,
    store: StateStore | None = None,
) -> dict[str, Any]:
    connector = connector or _default_connector
    limiter = RateLimiter(rate) if rate and rate > 0 else None
    open_ports: list[dict[str, Any]] = []
    closed = 0
    scanned_ports: set[int] = set()
    resumed = False

    if checkpoint_id and store is not None:
        state = store.get(checkpoint_id, "port_scan", default={})
        if isinstance(state, dict) and state.get("target") == target:
            scanned_ports = {int(p) for p in state.get("scanned_ports", [])}
            open_ports = list(state.get("open", []))
            closed = int(state.get("closed", 0))
            resumed = bool(scanned_ports)
        store.start_run(checkpoint_id, target=target, tool="port_scan", meta={"ports_total": len(ports)})

    def persist() -> None:
        if checkpoint_id and store is not None:
            store.set(
                checkpoint_id,
                "port_scan",
                {
                    "target": target,
                    "scanned_ports": sorted(scanned_ports),
                    "open": open_ports,
                    "closed": closed,
                    "ports_total": len(ports),
                },
            )

    def probe(p: int):
        if limiter is not None:
            limiter.wait()
        ok, banner = connector(target, p, timeout)
        return p, ok, banner

    pending = [p for p in ports if p not in scanned_ports]
    persist()
    with ThreadPoolExecutor(max_workers=max(1, workers)) as ex:
        futs = [ex.submit(probe, p) for p in pending]
        for f in as_completed(futs):
            p, ok, banner = f.result()
            scanned_ports.add(p)
            if ok:
                open_ports.append({"port": p, "banner": banner})
            else:
                closed += 1
            persist()

    open_ports.sort(key=lambda x: x["port"])
    if checkpoint_id and store is not None:
        store.finish_run(checkpoint_id, status="done")
        persist()
    return {
        "target": target,
        "open": open_ports,
        "counts": {"open": len(open_ports), "closed": closed, "scanned": len(scanned_ports)},
        "checkpoint_id": checkpoint_id,
        "resumed": resumed,
        "rate_limit": {"enabled": bool(limiter), "rate_per_second": rate},
    }


def scan_ports_async(
    target: str,
    ports: list[int],
    connector: Connector | None = None,
    timeout: float = 1.0,
    concurrency: int = 100,
    *,
    rate: float = 0.0,
    checkpoint_id: str | None = None,
    store: StateStore | None = None,
) -> dict[str, Any]:
    """Async bounded port scan variant (uses core.async_exec)."""
    connector = connector or _default_connector
    limiter = RateLimiter(rate) if rate and rate > 0 else None
    open_ports: list[dict[str, Any]] = []
    closed = 0
    scanned_ports: set[int] = set()
    resumed = False

    if checkpoint_id and store is not None:
        state = store.get(checkpoint_id, "port_scan", default={})
        if isinstance(state, dict) and state.get("target") == target:
            scanned_ports = {int(p) for p in state.get("scanned_ports", [])}
            open_ports = list(state.get("open", []))
            closed = int(state.get("closed", 0))
            resumed = bool(scanned_ports)
        store.start_run(checkpoint_id, target=target, tool="port_scan", meta={"ports_total": len(ports), "mode": "async"})

    def persist() -> None:
        if checkpoint_id and store is not None:
            store.set(
                checkpoint_id,
                "port_scan",
                {
                    "target": target,
                    "scanned_ports": sorted(scanned_ports),
                    "open": open_ports,
                    "closed": closed,
                    "ports_total": len(ports),
                    "mode": "async",
                },
            )

    async def worker(port: int) -> tuple[int, bool, str]:
        if limiter is not None:
            limiter.wait()
        ok, banner = await __import__("asyncio").to_thread(connector, target, port, timeout)
        return port, ok, banner

    pending = [p for p in ports if p not in scanned_ports]
    persist()
    results = run_async(gather_limited(pending, worker, limit=concurrency, return_exceptions=True))
    for item in results:
        if isinstance(item, Exception):
            continue
        p, ok, banner = item
        scanned_ports.add(p)
        if ok:
            open_ports.append({"port": p, "banner": banner})
        else:
            closed += 1
        persist()

    open_ports.sort(key=lambda x: x["port"])
    if checkpoint_id and store is not None:
        store.finish_run(checkpoint_id, status="done")
        persist()
    return {
        "target": target,
        "open": open_ports,
        "counts": {"open": len(open_ports), "closed": closed, "scanned": len(scanned_ports)},
        "checkpoint_id": checkpoint_id,
        "resumed": resumed,
        "rate_limit": {"enabled": bool(limiter), "rate_per_second": rate},
        "mode": "async",
    }


class PortScan(ToolBase):
    def meta(self) -> ToolMeta:
        return ToolMeta(
            name="port_scan",
            description="Native TCP connect port scan",
            input_types=["ip", "domain", "host"],
            category="network",
            mode="active",
            credit_cost=18,
        )

    def execute(self, target: str, flags: list[str] | None = None)-> ToolResult:
        flags = ToolBase.normalize_flags(flags)
        spec = next((f.split("=", 1)[1] for f in flags if f.startswith("--ports=")), None)
        ports = parse_ports(spec) if spec else list(TOP_PORTS)
        timeout = float(next((f.split("=", 1)[1] for f in flags if f.startswith("--timeout=")), "1.0"))
        rate = float(next((f.split("=", 1)[1] for f in flags if f.startswith("--rate=")), "0"))
        checkpoint_id = next((f.split("=", 1)[1] for f in flags if f.startswith("--checkpoint=")), None)
        concurrency = int(next((f.split("=", 1)[1] for f in flags if f.startswith("--concurrency=")), "100"))
        use_async = "--async" in flags
        store = StateStore() if checkpoint_id else None
        if use_async:
            res = scan_ports_async(target, ports, timeout=timeout, concurrency=concurrency, rate=rate, checkpoint_id=checkpoint_id, store=store)
        else:
            res = scan_ports(target, ports, timeout=timeout, workers=concurrency, rate=rate, checkpoint_id=checkpoint_id, store=store)
        score = min(res["counts"]["open"] * 5, 100)
        return ToolResult(score=score, flags=["port_scan"], data=res, report={"findings": res["open"]})


if __name__ == "__main__":  # pragma: no cover
    PortScan().main()
