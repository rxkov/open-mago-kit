"""Native IaC misconfiguration scanner (Checkov/KICS/Trivy-config inspired).

Scans Dockerfiles, Terraform (.tf), Kubernetes YAML, and GitHub Actions workflows
for common security misconfigurations. Rule-based, no external scanner dependency.
"""
from __future__ import annotations

import re
from pathlib import Path
from typing import Any

from core.contracts import ToolBase, ToolMeta, ToolResult

Rule = dict[str, Any]


def _rules() -> list[Rule]:
    return [
        # Dockerfile
        {"id": "IAC001", "severity": "high", "target": "dockerfile", "pattern": r"(?im)^FROM\s+.*:latest\b", "title": "Docker image uses latest tag", "detail": "Pin image versions for reproducibility and security."},
        {"id": "IAC002", "severity": "medium", "target": "dockerfile", "pattern": r"(?im)^USER\s+root\b", "title": "Container runs as root", "detail": "Use a non-root USER."},
        {"id": "IAC003", "severity": "high", "target": "dockerfile", "pattern": r"(?im)^ADD\s+", "title": "ADD used instead of COPY", "detail": "ADD can fetch remote URLs and unpack archives unexpectedly; prefer COPY."},
        {"id": "IAC004", "severity": "high", "target": "dockerfile", "pattern": r"(?i)(ENV|ARG)\s+[A-Z0-9_]*(PASSWORD|SECRET|TOKEN|API_KEY)[A-Z0-9_]*\s*=", "title": "Secret in Dockerfile ENV/ARG", "detail": "Do not bake secrets into image layers."},
        {"id": "IAC005", "severity": "medium", "target": "dockerfile", "pattern": r"(?im)^RUN\s+.*curl.*\|\s*(sh|bash)", "title": "Pipe curl to shell", "detail": "Remote script execution in build is risky."},
        # Terraform
        {"id": "IAC010", "severity": "high", "target": "terraform", "pattern": r'(?i)cidr_blocks\s*=\s*\[\s*"0\.0\.0\.0/0"\s*\]', "title": "Terraform allows 0.0.0.0/0 ingress", "detail": "Restrict ingress CIDR ranges."},
        {"id": "IAC011", "severity": "high", "target": "terraform", "pattern": r"(?i)acl\s*=\s*\"public-read\"", "title": "S3 bucket public-read ACL", "detail": "Avoid public S3 ACLs."},
        {"id": "IAC012", "severity": "medium", "target": "terraform", "pattern": r"(?i)encrypted\s*=\s*false", "title": "Encryption disabled", "detail": "Enable encryption at rest."},
        {"id": "IAC013", "severity": "high", "target": "terraform", "pattern": r"(?i)access_key\s*=\s*\"AKIA[0-9A-Z]{16}\"", "title": "Hardcoded AWS access key in Terraform", "detail": "Use variables/secret manager."},
        # Kubernetes
        {"id": "IAC020", "severity": "high", "target": "kubernetes", "pattern": r"(?im)^\s*privileged:\s*true\b", "title": "Privileged container", "detail": "Avoid privileged containers."},
        {"id": "IAC021", "severity": "high", "target": "kubernetes", "pattern": r"(?im)^\s*allowPrivilegeEscalation:\s*true\b", "title": "Privilege escalation allowed", "detail": "Set allowPrivilegeEscalation: false."},
        {"id": "IAC022", "severity": "medium", "target": "kubernetes", "pattern": r"(?im)^\s*runAsNonRoot:\s*false\b", "title": "runAsNonRoot disabled", "detail": "Run containers as non-root."},
        {"id": "IAC023", "severity": "medium", "target": "kubernetes", "pattern": r"(?im)^\s*hostNetwork:\s*true\b", "title": "hostNetwork enabled", "detail": "Avoid hostNetwork unless required."},
        {"id": "IAC006", "severity": "medium", "target": "dockerfile", "pattern": r"(?im)^RUN\s+.*chmod\s+777\b", "title": "chmod 777 in Dockerfile", "detail": "Avoid world-writable permissions."},
        # Terraform
        {"id": "IAC010", "severity": "high", "target": "terraform", "pattern": r'(?i)cidr_blocks\s*=\s*\[\s*"0\.0\.0\.0/0"\s*\]', "title": "Terraform allows 0.0.0.0/0 ingress", "detail": "Restrict ingress CIDR ranges."},
        {"id": "IAC011", "severity": "high", "target": "terraform", "pattern": r"(?i)acl\s*=\s*\"public-read\"", "title": "S3 bucket public-read ACL", "detail": "Avoid public S3 ACLs."},
        {"id": "IAC012", "severity": "medium", "target": "terraform", "pattern": r"(?i)encrypted\s*=\s*false", "title": "Encryption disabled", "detail": "Enable encryption at rest."},
        {"id": "IAC013", "severity": "high", "target": "terraform", "pattern": r'(?i)access_key\s*=\s*"AKIA[0-9A-Z]{16}"', "title": "Hardcoded AWS access key in Terraform", "detail": "Use variables/secret manager."},
        {"id": "IAC014", "severity": "medium", "target": "terraform", "pattern": r"(?im)^\s*publicly_accessible\s*=\s*true\b", "title": "Terraform resource publicly accessible", "detail": "Avoid publicly accessible databases/resources unless required."},
        # Kubernetes
        {"id": "IAC020", "severity": "high", "target": "kubernetes", "pattern": r"(?im)^\s*privileged:\s*true\b", "title": "Privileged container", "detail": "Avoid privileged containers."},
        {"id": "IAC021", "severity": "high", "target": "kubernetes", "pattern": r"(?im)^\s*allowPrivilegeEscalation:\s*true\b", "title": "Privilege escalation allowed", "detail": "Set allowPrivilegeEscalation: false."},
        {"id": "IAC022", "severity": "medium", "target": "kubernetes", "pattern": r"(?im)^\s*runAsNonRoot:\s*false\b", "title": "runAsNonRoot disabled", "detail": "Run containers as non-root."},
        {"id": "IAC023", "severity": "medium", "target": "kubernetes", "pattern": r"(?im)^\s*hostNetwork:\s*true\b", "title": "hostNetwork enabled", "detail": "Avoid hostNetwork unless required."},
        {"id": "IAC024", "severity": "medium", "target": "kubernetes", "pattern": r"(?im)^\s*readOnlyRootFilesystem:\s*false\b", "title": "readOnlyRootFilesystem disabled", "detail": "Prefer read-only root filesystem."},
        {"id": "IAC025", "severity": "medium", "target": "kubernetes", "pattern": r"(?im)^\s*image:\s*[^\n]*:latest\b", "title": "Kubernetes image uses latest tag", "detail": "Pin container image versions."},
        # GitHub Actions
        {"id": "IAC030", "severity": "high", "target": "gha", "pattern": r"(?im)^\s*uses:\s*[^@\n]+@(main|master|HEAD)\b", "title": "GitHub Action not pinned", "detail": "Pin actions to a full commit SHA."},
        {"id": "IAC031", "severity": "medium", "target": "gha", "pattern": r"(?im)^\s*permissions:\s*write-all\b", "title": "Overly broad GHA permissions", "detail": "Use least-privilege permissions."},
    ]


def _detect_type(path: Path, content: str) -> str:
    name = path.name.lower()
    if name == "dockerfile" or name.endswith(".dockerfile"):
        return "dockerfile"
    if path.suffix == ".tf":
        return "terraform"
    if path.suffix in {".yaml", ".yml"}:
        if "apiVersion:" in content and "kind:" in content:
            return "kubernetes"
        if ".github/workflows" in str(path).replace("\\", "/") or ("jobs:" in content and "runs-on:" in content):
            return "gha"
    return "unknown"


def scan_text(content: str, source: str = "<memory>", ftype: str | None = None) -> list[dict[str, Any]]:
    p = Path(source)
    typ = ftype or _detect_type(p, content)
    findings: list[dict[str, Any]] = []
    for rule in _rules():
        if rule["target"] != typ:
            continue
        m = re.search(rule["pattern"], content)
        if not m:
            continue
        line = content[:m.start()].count("\n") + 1
        findings.append({
            "rule_id": rule["id"],
            "severity": rule["severity"],
            "title": rule["title"],
            "detail": rule["detail"],
            "source": source,
            "line": line,
            "match": m.group(0)[:120],
            "type": typ,
        })
    return findings


def scan_path(path: str | Path) -> dict[str, Any]:
    root = Path(path)
    files: list[Path] = []
    if root.is_file():
        files = [root]
    else:
        for ext in ("Dockerfile", "*.dockerfile", "*.tf", "*.yaml", "*.yml"):
            files.extend(root.rglob(ext))
    findings: list[dict[str, Any]] = []
    scanned = 0
    for f in files:
        try:
            if f.is_file() and f.stat().st_size <= 1_000_000:
                content = f.read_text(encoding="utf-8", errors="ignore")
                typ = _detect_type(f, content)
                if typ == "unknown":
                    continue
                scanned += 1
                findings.extend(scan_text(content, str(f), typ))
        except Exception:
            continue
    sev_order = {"critical": 0, "high": 1, "medium": 2, "low": 3, "info": 4}
    findings.sort(key=lambda x: (sev_order.get(x["severity"], 9), x["source"], x["line"]))
    return {"target": str(root), "scanned_files": scanned, "findings": findings, "count": len(findings)}


class IacScan(ToolBase):
    def meta(self) -> ToolMeta:
        return ToolMeta(
            name="iac_scan",
            description="Scan IaC files for common misconfigurations (Dockerfile/Terraform/K8s/GHA)",
            input_types=["path", "file", "directory"],
            category="defense",
            mode="passive",
            credit_cost=15,
        )

    def execute(self, target: str, flags: list[str] | None = None)-> ToolResult:
        res = scan_path(target)
        score = min(res["count"] * 10, 100)
        return ToolResult(score=score, flags=["iac_scan"], data=res, report={"findings": res["findings"]})


if __name__ == "__main__":  # pragma: no cover
    IacScan().main()
