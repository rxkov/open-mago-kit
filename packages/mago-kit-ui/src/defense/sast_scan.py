"""Python SAST scan (Bandit/Semgrep-inspired AST subset, native)."""
from __future__ import annotations

from core.contracts import ToolBase, ToolMeta, ToolResult
from defense.sast.scanner import scan_path


class SastScan(ToolBase):
    def meta(self) -> ToolMeta:
        return ToolMeta(name="sast_scan", description="Python AST security scan (Bandit/Semgrep-inspired subset)", input_types=["file", "path", "directory"], category="defense", mode="passive", credit_cost=10)

    def execute(self, target: str, flags: list[str] | None = None)-> ToolResult:
        report = scan_path(target)
        d = report.to_dict()
        return ToolResult(score=min(len(d["findings"]) * 10, 100), flags=["sast_scan"], data=d, report={"findings": d["findings"]})


if __name__ == "__main__":  # pragma: no cover
    SastScan().main()
