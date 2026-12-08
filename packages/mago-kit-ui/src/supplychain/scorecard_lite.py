"""Local supply-chain hygiene checks (OpenSSF Scorecard-inspired subset).

Performs offline checks on a repository/path: LICENSE, SECURITY policy, CI,
dependabot/renovate, CODEOWNERS, pinned actions heuristic, dangerous workflow patterns.
"""
from __future__ import annotations

from pathlib import Path
from typing import Any

from core.contracts import ToolBase, ToolMeta, ToolResult


def check_repo(path: str | Path) -> dict[str, Any]:
    root = Path(path)
    checks: list[dict[str, Any]] = []

    def add(name: str, ok: bool, severity: str, detail: str):
        checks.append({"check": name, "ok": ok, "severity": severity, "detail": detail})

    add("license", any(root.glob("LICENSE*")), "medium", "LICENSE file present" if any(root.glob("LICENSE*")) else "Missing LICENSE file")
    add("security_policy", any(root.glob("SECURITY*")) or (root/".github"/"SECURITY.md").exists(), "medium", "SECURITY policy present" if (any(root.glob("SECURITY*")) or (root/".github"/"SECURITY.md").exists()) else "Missing SECURITY policy")
    add("codeowners", (root/"CODEOWNERS").exists() or (root/".github"/"CODEOWNERS").exists(), "low", "CODEOWNERS present" if ((root/"CODEOWNERS").exists() or (root/".github"/"CODEOWNERS").exists()) else "Missing CODEOWNERS")
    dep = (root/".github"/"dependabot.yml").exists() or (root/".github"/"dependabot.yaml").exists() or (root/"renovate.json").exists() or (root/".github"/"renovate.json").exists()
    add("dependency_update", dep, "medium", "Dependabot/Renovate config present" if dep else "Missing dependency update automation config")
    workflows = list((root/".github"/"workflows").glob("*.y*ml")) if (root/".github"/"workflows").exists() else []
    add("ci_workflows", bool(workflows), "low", f"{len(workflows)} workflow(s) found" if workflows else "No GitHub Actions workflows found")

    pinned = True
    dangerous = []
    for wf in workflows:
        try:
            text = wf.read_text(encoding="utf-8", errors="ignore")
        except Exception:
            continue
        for line in text.splitlines():
            s = line.strip()
            if s.startswith("uses:") and "@" in s and not any(x in s for x in ["@main", "@master", "@HEAD"]):
                # has @ but may be pinned to sha? sha is 40 hex
                ref = s.split("@")[-1].strip()
                if not __import__('re').fullmatch(r"[0-9a-fA-F]{40}", ref):
                    pinned = False
            if "pull_request_target" in s:
                dangerous.append(f"{wf.name}: pull_request_target")
            if "permissions: write-all" in s:
                dangerous.append(f"{wf.name}: permissions write-all")
    if workflows:
        add("actions_pinned", pinned, "medium", "Action refs appear pinned" if pinned else "Some actions not pinned to full SHA")
        add("dangerous_workflows", not dangerous, "high", "No obvious dangerous workflow patterns" if not dangerous else "; ".join(dangerous[:10]))

    add("readme", any(root.glob("README*")), "low", "README present" if any(root.glob("README*")) else "Missing README")

    passed = sum(1 for c in checks if c["ok"])
    total = len(checks)
    score = int((passed / total) * 100) if total else 0
    return {"target": str(root), "score": score, "passed": passed, "total": total, "checks": checks}


class ScorecardLite(ToolBase):
    def meta(self) -> ToolMeta:
        return ToolMeta(
            name="scorecard_lite",
            description="Local supply-chain hygiene checks (OpenSSF Scorecard-inspired subset)",
            input_types=["path", "directory"],
            category="defense",
            mode="passive",
            credit_cost=10,
        )

    def execute(self, target: str, flags: list[str] | None = None)-> ToolResult:
        res = check_repo(target)
        return ToolResult(score=res["score"], flags=["scorecard_lite"], data=res, report={"findings": [c for c in res["checks"] if not c["ok"]]})


if __name__ == "__main__":  # pragma: no cover
    ScorecardLite().main()
