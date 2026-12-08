"""web_recon_pipeline — Automated web reconnaissance pipeline."""
from __future__ import annotations

from importlib import import_module

from core.contracts import ToolBase, ToolMeta, ToolResult

PHASES = [
    "subdomain_enum",
    "subdomain_takeover",
    "tech_detector",
    "header_audit",
    "cors_exploit",
    "tls_probe",
]

# Explicit registry: phase -> (module, class). No dynamic discovery/orchestration.
_PHASE_REGISTRY: dict[str, tuple[str, str]] = {
    "subdomain_enum": ("recon.subdomain_aggregate", "SubdomainAggregate"),
    "subdomain_takeover": ("web.subdomain_takeover", "SubdomainTakeover"),
    "tech_detector": ("web.tech_fingerprint", "TechFingerprint"),
    "header_audit": ("web.security_headers", "SecurityHeadersAudit"),
    "cors_exploit": ("web.cors_audit", "CORSAudit"),
    "tls_probe": ("web.tls_probe", "TlsProbeTool"),
}


def _resolve_phase(phase: str):
    spec = _PHASE_REGISTRY.get(phase)
    if not spec:
        return None, f"tool_not_found: {phase}"
    module_name, class_name = spec
    try:
        module = import_module(module_name)
    except Exception as e:
        return None, f"tool_not_found: {phase} ({e.__class__.__name__})"
    cls = getattr(module, class_name, None)
    if cls is None:
        return None, f"tool_not_found: {phase}"
    return cls, None


class WebReconPipeline(ToolBase):
    def meta(self) -> ToolMeta:
        return ToolMeta(
            name="web_recon_pipeline",
            description="Automated web recon pipeline — subdomain, takeover, tech, headers, CORS, TLS",
            input_types=["domain"],
            category="recon",
            mode="passive",
            credit_cost=40,
        )

    def execute(self, target: str, flags: list[str] | None = None)-> ToolResult:
        flags = ToolBase.normalize_flags(flags)
        phases_flag = next((f.split("=", 1)[1] for f in flags if f.startswith("--phases=")), None)
        phases = [p.strip() for p in phases_flag.split(",") if p.strip()] if phases_flag else list(PHASES)
        phase_flags = [f for f in flags if not f.startswith("--phases=")]

        results: dict[str, dict] = {}
        total_score = 0
        scored = 0

        for phase in phases:
            cls, err = _resolve_phase(phase)
            if err or cls is None:
                results[phase] = {"error": err or f"tool_not_found: {phase}"}
                continue
            try:
                tool = cls()
                r = tool.execute(target, list(phase_flags))
                score = int(getattr(r, "score", 0) or 0)
                data = getattr(r, "data", {}) or {}
                summary = str(data)[:500]
                results[phase] = {"status": "ok", "score": score, "summary": summary}
                total_score += score
                scored += 1
            except Exception as e:  # pragma: no cover - defensive
                results[phase] = {"error": f"{e.__class__.__name__}: {e}"[:200]}

        avg_score = (total_score // scored) if scored else 0
        return ToolResult(
            score=min(avg_score, 100),
            data={"domain": target, "phases": list(results.keys()), "results": results},
        )


if __name__ == "__main__":  # pragma: no cover
    WebReconPipeline().main()  # pragma: no cover
