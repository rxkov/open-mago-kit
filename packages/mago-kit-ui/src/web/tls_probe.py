"""
tls_probe — passive TLS certificate and cipher analysis.
CLI entry point. Core logic in tls_probe_core.py
"""



from core.async_exec import gather_limited, run_async
from core.contracts import ToolBase, ToolMeta, ToolResult
from core.rate_limit import RateLimiter
from core.store import StateStore
from web.tls_probe_core import build_findings, fetch_cert, parse_cert, score


class TlsProbeTool(ToolBase):
    def meta(self) -> ToolMeta:
        return ToolMeta(
            name="tls_probe",
            description="Passive TLS certificate audit — version, cipher, expiry, SANs",
            input_types=["domain", "url"],
            category="analysis",
            estimated_duration=10,
            mode="passive",
            credit_cost=10,
        )

    def _probe_one(self, target: str) -> dict:
        import re

        host = re.sub(r"^https?://", "", target).split("/")[0].split(":")[0]
        port = 443
        conn = fetch_cert(host, port)
        if conn is None:
            return {"host": host, "port": port, "error": f"Could not connect to {host}:{port}", "flags": ["tls_connection_failed"], "score": 0, "findings": []}
        cert_data = parse_cert(conn)
        tls_score, result_flags = score(cert_data)
        findings = build_findings(result_flags, cert_data)
        return {"host": host, "port": port, **cert_data, "flags": ["tls_probe", *result_flags], "score": tls_score, "findings": findings}

    def execute(self, target: str, flags: list[str] | None = None)-> ToolResult:
        flags = ToolBase.normalize_flags(flags)
        targets_flag = next((f.split("=", 1)[1] for f in flags if f.startswith("--targets=")), None)
        rate = float(next((f.split("=", 1)[1] for f in flags if f.startswith("--rate=")), "0") or 0)
        checkpoint_id = next((f.split("=", 1)[1] for f in flags if f.startswith("--checkpoint=")), None)
        async_mode = "--async" in flags
        concurrency = int(next((f.split("=", 1)[1] for f in flags if f.startswith("--concurrency=")), "4") or 4)
        store = StateStore() if checkpoint_id else None
        if targets_flag:
            targets = [t.strip() for t in targets_flag.split(",") if t.strip()]
            limiter = RateLimiter(rate) if rate and rate > 0 else None
            results = []
            seen = set()
            resumed = False
            if checkpoint_id and store is not None:
                state = store.get(checkpoint_id, "tls_probe", default={})
                if isinstance(state, dict) and state.get("targets") == targets:
                    results = list(state.get("results") or [])
                    seen = {str(x.get("host")) for x in results if isinstance(x, dict)}
                    resumed = bool(results)
                store.start_run(checkpoint_id, target=",".join(targets[:3]), tool="tls_probe", meta={"total": len(targets)})

            def persist() -> None:
                if checkpoint_id and store is not None:
                    store.set(checkpoint_id, "tls_probe", {"targets": targets, "results": results, "total": len(targets)})

            def one(t: str) -> dict:
                if limiter is not None:
                    limiter.wait()
                return self._probe_one(t)

            pending = [t for t in targets if t.split('/')[0].replace('https://','').replace('http://','').split(':')[0] not in seen]
            persist()
            if async_mode and pending:
                async def worker(t: str):
                    return await __import__("asyncio").to_thread(one, t)
                rows = run_async(gather_limited(pending, worker, limit=max(1, concurrency), return_exceptions=True))
                for row in rows:
                    if isinstance(row, Exception):
                        continue
                    results.append(row)
                    persist()
            else:
                for t in pending:
                    results.append(one(t))
                    persist()
            if checkpoint_id and store is not None:
                store.finish_run(checkpoint_id, status="done")
                persist()
            avg = round(sum(int(r.get("score", 0)) for r in results) / max(1, len(results)))
            return ToolResult(score=avg, flags=["tls_probe"], data={"targets": targets, "results": results, "count": len(results), "checkpoint_id": checkpoint_id, "resumed": resumed, "rate_limit": {"enabled": bool(limiter), "rate_per_second": rate}, "mode": "async" if async_mode else "sync"}, report={"findings": [f for r in results for f in (r.get("findings") or [])][:200]})

        res = self._probe_one(target)
        return ToolResult(
            score=int(res.get("score", 0)),
            flags=list(res.get("flags") or ["tls_probe"]),
            data={k: v for k, v in res.items() if k not in {"flags", "score", "findings"}},
            report={
                "tls_certificates": {
                    "current": {
                        "cn": res.get("cn"),
                        "san": res.get("san", []),
                        "issuer": res.get("issuer"),
                        "valid_from": res.get("valid_from"),
                        "valid_until": res.get("valid_until"),
                        "protocol": res.get("protocol"),
                        "cipher": res.get("cipher"),
                    }
                },
                "findings": res.get("findings", []),
            },
        )


if __name__ == "__main__":  # pragma: no cover
    TlsProbeTool().main()  # pragma: no cover
