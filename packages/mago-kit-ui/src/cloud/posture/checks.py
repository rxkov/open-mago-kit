"""
Module: packages/mago-kit-ui/src/cloud/posture/checks.py

Repository documentation for the Open MAGO Kit codebase.
"""

from __future__ import annotations

from typing import Any

from .models import PostureFinding


def _provider(cfg: dict[str, Any]) -> str:
    return str(cfg.get("provider", "aws")).lower()


def check_s3(cfg: dict[str, Any]) -> list[PostureFinding]:
    prov = _provider(cfg)
    findings: list[PostureFinding] = []
    for b in cfg.get("s3_buckets", []) or []:
        name = b.get("name", "unknown")
        res = f"s3://{name}"
        if b.get("acl_public") is True or b.get("public") is True:
            findings.append(PostureFinding("AWS_S3_PUBLIC_ACL", "high", prov, res, "S3 bucket publicly accessible", "Bucket ACL/policy allows public access", "Disable public ACL/policy; use bucket policy and block public access"))
        if not b.get("encryption"):
            findings.append(PostureFinding("AWS_S3_UNENCRYPTED", "medium", prov, res, "S3 bucket encryption disabled", "Bucket has no default encryption configured", "Enable SSE-S3 or SSE-KMS default encryption"))
    return findings


def check_security_groups(cfg: dict[str, Any]) -> list[PostureFinding]:
    prov = _provider(cfg)
    findings: list[PostureFinding] = []
    for sg in cfg.get("security_groups", []) or []:
        sg_id = sg.get("id", "unknown-sg")
        for rule in sg.get("ingress", []) or []:
            cidr = str(rule.get("cidr", ""))
            if cidr in {"0.0.0.0/0", "::/0"}:
                findings.append(PostureFinding("AWS_SG_OPEN_INGRESS", "high", prov, sg_id, "Security group allows open ingress", f"Ingress {rule.get('protocol','tcp')}/{rule.get('port','*')} from {cidr}", "Restrict ingress CIDRs to known networks"))
                break
    return findings


def check_iam(cfg: dict[str, Any]) -> list[PostureFinding]:
    prov = _provider(cfg)
    findings: list[PostureFinding] = []
    for pol in cfg.get("iam_policies", []) or []:
        name = pol.get("name", "unknown-policy")
        doc = pol.get("document", {})
        stmts = doc.get("Statement", [])
        if isinstance(stmts, dict):
            stmts = [stmts]
        for stmt in stmts:
            if stmt.get("Effect") == "Allow" and stmt.get("Action") == "*" and stmt.get("Resource") == "*":
                findings.append(PostureFinding("AWS_IAM_WILDCARD_POLICY", "high", prov, f"iam:policy/{name}", "IAM wildcard allow policy", "Policy grants Action=* on Resource=*", "Scope IAM actions/resources to least privilege"))
                break
    return findings


def check_cloudtrail(cfg: dict[str, Any]) -> list[PostureFinding]:
    prov = _provider(cfg)
    ct = cfg.get("cloudtrail") or {}
    if not ct:
        return []
    if not ct.get("enabled", True):
        return [PostureFinding("AWS_CLOUDTRAIL_DISABLED", "high", prov, "cloudtrail", "CloudTrail disabled", "Account/cloudtrail logging is disabled", "Enable CloudTrail with multi-region logging and log validation")]
    return []
