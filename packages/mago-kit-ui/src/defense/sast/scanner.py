"""Python SAST scanner."""
from __future__ import annotations

import ast
from pathlib import Path

from defense.sast.models import SASTReport
from defense.sast.visitor import scan_tree


def scan_source(source: str, filename: str = "<memory>") -> SASTReport:
    report = SASTReport(target=filename, scanned_files=1)
    try:
        tree = ast.parse(source, filename=filename)
    except SyntaxError as e:
        report.errors.append(f"{filename}:{e.lineno}: {e.msg}")
        return report
    report.findings = scan_tree(tree, filename)
    return report


def scan_path(path: str | Path) -> SASTReport:
    p = Path(path)
    if p.is_file():
        return scan_source(p.read_text(errors="replace"), filename=str(p))
    report = SASTReport(target=str(p), scanned_files=0)
    for file in sorted(p.rglob("*.py")):
        sub = scan_source(file.read_text(errors="replace"), filename=str(file))
        report.scanned_files += sub.scanned_files
        report.findings.extend(sub.findings)
        report.errors.extend(sub.errors)
    return report
