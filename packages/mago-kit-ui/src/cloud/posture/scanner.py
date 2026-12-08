"""
Module: packages/mago-kit-ui/src/cloud/posture/scanner.py

Repository documentation for the Open MAGO Kit codebase.
"""

from __future__ import annotations

from typing import Any

from .checks import check_cloudtrail, check_iam, check_s3, check_security_groups
from .models import PostureFinding

CHECKS = [check_s3, check_security_groups, check_iam, check_cloudtrail]


def scan_config(config: dict[str, Any]) -> list[PostureFinding]:
    findings: list[PostureFinding] = []
    for check in CHECKS:
        findings.extend(check(config))
    return findings
