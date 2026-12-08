"""oidc_trust_mapper_core — OIDC federation trust chain analysis logic."""

from __future__ import annotations

import json
import os
import sys
from datetime import UTC, datetime
from pathlib import Path
from typing import Any

try:
    import yaml
except ImportError:
    yaml = None  # type: ignore

try:
    import requests
except ImportError:
    requests = None  # type: ignore

HARDRAIL_ENV = "SCAN_ROLE_ARN"
HARDRAIL_PREFIXES: tuple[str, ...] = ("arn:aws:iam::000000000000:", "arn:aws:iam::111111111111:", "arn:aws:iam::123456789012:", "test-", "sandbox-", "lab-")
KNOWN_GOOD_ISS: set[str] = {
    "https://token.actions.githubusercontent.com",
    "https://accounts.google.com",
    "https://sts.windows.net",
    "https://accounts.spotify.com",
    "https://gitlab.com",
    "https://oidc.eks.us-east-1.amazonaws.com",
    "https://kubernetes.default.svc",
}


def hardrail_check():
    prefix = os.environ.get(HARDRAIL_ENV, "")
    if not any(prefix.startswith(p) for p in HARDRAIL_PREFIXES):
        sys.exit(f"[!] ABORT: {HARDRAIL_ENV} must start with sandbox prefix")


class OIDCTrustMapper:
    def __init__(self, workflow_file=None, output_dir: Path | None = None):
        from core.config import tmp_dir
        if output_dir is None:
            output_dir = tmp_dir() / "oidc-mapper"
        if not workflow_file:
            hardrail_check()
        self.workflow_file = workflow_file
        self.output_dir = output_dir
        self.output_dir.mkdir(parents=True, exist_ok=True)
        self.findings: dict[str, Any] = {
            "input": workflow_file or os.environ.get(HARDRAIL_ENV, "n/a"),
            "federation_count": 0,
            "iss_claims_allowed": [],
            "novel_iss_claims": [],
            "max_chain_length": 0,
            "trust_policy_overpermissive": False,
            "audience_validation_strict": True,
            "subject_validation_pattern": None,
            "subject_wildcard_present": False,
            "remediation": "",
            "confidence": "unknown",
            "timestamp_utc": datetime.now(UTC).isoformat().replace("+00:00", "Z"),
        }

    def analyze_workflow(self, path):
        try:
            with open(path) as f:
                wf = yaml.safe_load(f) if yaml else json.load(f)
        except (OSError, Exception) as e:
            print(f"[!] Cannot parse workflow: {e}")
            return
        perms = wf.get("permissions", {})
        if isinstance(perms, dict) and perms.get("id-token") == "write":
            self.findings["federation_count"] += 1
            print(f"[+] Workflow {path} requests id-token: write (OIDC)")
        for job_name, job in wf.get("jobs", {}).items():
            jperms = job.get("permissions", {})
            if isinstance(jperms, dict) and jperms.get("id-token") == "write":
                self.findings["federation_count"] += 1
                for step in job.get("steps", []):
                    uses = step.get("uses", "")
                    if "aws-actions/configure-aws-credentials" in uses:
                        role_arn = (step.get("with") or {}).get("role-to-assume")
                        if role_arn:
                            print(f"[+] Job {job_name} assumes {role_arn} via OIDC")
                            self.findings["iss_claims_allowed"].append("https://token.actions.githubusercontent.com")
                    elif "google-github-actions/auth" in uses:
                        self.findings["iss_claims_allowed"].append("https://token.actions.githubusercontent.com")
                        wip = (step.get("with") or {}).get("workload_identity_provider")
                        if wip:
                            print(f"[+] Job {job_name} uses GCP WIF: {wip}")

    def analyze_iam_trust_policy(self, policy):
        for stmt in policy.get("Statement", []):
            principal = stmt.get("Principal", {})
            if "Federated" in principal:
                fed = principal["Federated"]
                if isinstance(fed, str):
                    self.findings["iss_claims_allowed"].append(fed)
                elif isinstance(fed, list):
                    self.findings["iss_claims_allowed"].extend(fed)
            conds = stmt.get("Condition", {})
            string_equals = conds.get("StringEquals", {})
            string_like = conds.get("StringLike", {})
            aud_keys = [k for k in (string_equals.keys() | string_like.keys()) if "aud" in k]
            if not aud_keys or any(k in string_like for k in aud_keys):
                self.findings["audience_validation_strict"] = False
            sub_keys = [k for k in (string_equals.keys() | string_like.keys()) if "sub" in k]
            for sk in sub_keys:
                val = string_equals.get(sk) or string_like.get(sk)
                self.findings["subject_validation_pattern"] = val
                if isinstance(val, str) and ("*" in val or val.endswith(":")):
                    self.findings["subject_wildcard_present"] = True
        if self.findings["subject_wildcard_present"]:
            self.findings["trust_policy_overpermissive"] = True

    def detect_novel_iss(self):
        for iss in set(self.findings["iss_claims_allowed"]):
            if not any(iss.startswith(known) for known in KNOWN_GOOD_ISS):
                self.findings["novel_iss_claims"].append(iss)
        self.findings["max_chain_length"] = len(set(self.findings["iss_claims_allowed"]))

    def assess(self):
        actions = []
        if self.findings["subject_wildcard_present"]:
            actions.append("CRITICAL: subject wildcard in trust policy — restrict to exact ref")
        if not self.findings["audience_validation_strict"]:
            actions.append("HIGH: audience claim not strictly validated — set to exact aud")
        if self.findings["novel_iss_claims"]:
            actions.append(f"REVIEW: novel iss claims {self.findings['novel_iss_claims']}")
        self.findings["remediation"] = " | ".join(actions) or "No issues detected"
        self.findings["confidence"] = (
            "highly_likely" if (self.findings["subject_wildcard_present"] or not self.findings["audience_validation_strict"]) else "low"
        )

    def emit_findings(self):
        path = self.output_dir / "findings.json"
        with open(path, "w") as f:
            json.dump(self.findings, f, indent=2)
        print(f"[+] Findings: {path}")

    def run(self):
        if self.workflow_file:
            self.analyze_workflow(self.workflow_file)
        else:
            print("[*] No --workflow given; expecting IAM trust policy via stdin (JSON)")
            try:
                policy = json.load(sys.stdin)
                self.analyze_iam_trust_policy(policy)
            except json.JSONDecodeError as e:
                print(f"[!] Invalid JSON on stdin: {e}", file=sys.stderr)
                sys.exit(2)
        self.detect_novel_iss()
        self.assess()
        self.emit_findings()
        return self.findings
