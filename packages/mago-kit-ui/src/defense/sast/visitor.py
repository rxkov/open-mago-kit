"""AST visitor running SAST rules."""
from __future__ import annotations

import ast

from defense.sast.models import SASTFinding
from defense.sast.rules import RULES


def scan_tree(tree: ast.AST, filename: str) -> list[SASTFinding]:
    findings: list[SASTFinding] = []
    for node in ast.walk(tree):
        for rule in RULES:
            findings.extend(rule(node, filename))
    return findings
