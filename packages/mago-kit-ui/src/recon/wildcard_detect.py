"""Wildcard DNS detection for a domain (native)."""
from __future__ import annotations

from core.contracts import ToolBase, ToolMeta, ToolResult
from recon.dns_bruteforce import detect_wildcard


class WildcardDetect(ToolBase):
    def meta(self) -> ToolMeta:
        return ToolMeta(
            name="wildcard_detect",
            description="Detect wildcard DNS behavior for a domain using random probes",
            input_types=["domain"],
            category="recon",
            mode="active",
            credit_cost=5,
        )

    def execute(self, target: str, flags: list[str] | None = None) -> ToolResult:
        flags = ToolBase.normalize_flags(flags)
        timeout = float(next((f.split("=", 1)[1] for f in flags if f.startswith("--timeout=")), "5.0"))
        res = detect_wildcard(target.strip().lower().rstrip("."), timeout=timeout)
        res["domain"] = target
        score = 70 if res.get("wildcard") else 0
        return ToolResult(score=score, flags=["wildcard_detect"], data=res, report={"findings": [res]})


if __name__ == "__main__":  # pragma: no cover
    WildcardDetect().main()
