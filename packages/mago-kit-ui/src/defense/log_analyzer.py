#!/usr/bin/env python3
"""Analyze HTTP access logs for scanning/attack patterns (Maltrail-adjacent, native).

Usage:
  python3 log_analyzer.py /var/log/nginx/access.log [--tail N]
  mago tool log_analyzer /path/to/access.log
"""

from __future__ import annotations

import contextlib
import sys

from core.contracts import ToolBase, ToolMeta, ToolResult
from defense.log_analyzer_logic import analyze, parse_log


def analyze_log_file(path: str, tail: int = 10000) -> dict:
    entries = parse_log(path, tail=tail)
    result = analyze(entries)
    result["path"] = str(path)
    result["parsed_entries"] = len(entries)
    result["tail"] = tail
    return result


class LogAnalyzer(ToolBase):
    def meta(self) -> ToolMeta:
        return ToolMeta(
            name="log_analyzer",
            description="Analyze HTTP access logs for scanner/fuzzing/attack patterns (nginx combined format)",
            input_types=["file", "path"],
            category="defense",
            mode="passive",
            credit_cost=10,
        )

    def execute(self, target: str, flags: list[str] | None = None)-> ToolResult:
        flags = ToolBase.normalize_flags(flags)
        tail = 10000
        for f in flags:
            if f.startswith("--tail="):
                with contextlib.suppress(Exception):
                    tail = int(f.split("=", 1)[1])
        res = analyze_log_file(target, tail=tail)
        return ToolResult(
            score=int(res.get("score", 0)),
            flags=["log_analyzer"],
            data=res,
            report={"findings": res.get("detected_probes", [])},
        )


def main():
    if len(sys.argv) < 2 or sys.argv[1] in ("-h", "--help"):
        print("Usage: log_analyzer.py <logfile> [--tail N]")
        if len(sys.argv) < 2:
            sys.exit(1)
        return
    logfile = sys.argv[1]
    tail = 10000
    if "--tail" in sys.argv:
        idx = sys.argv.index("--tail")
        if idx + 1 < len(sys.argv):
            tail = int(sys.argv[idx + 1])
    res = analyze_log_file(logfile, tail=tail)
    print(f"[*] Log Analyzer: {logfile}")
    print(f"[+] Parsed {res.get('parsed_entries', 0)} entries")
    print(f"Score: {res.get('score', 0)}/100 Suspicious: {res.get('suspicious_ip_count', 0)}")
    for probe in res.get("detected_probes", [])[:10]:
        print(f"  - {probe['ip']} score={probe['score']} {probe.get('indicators', [])[:2]}")
    from core.output import emit_result
    emit_result("log_analyzer", logfile, res, score=int(res.get("score", 0) or 0), findings=res.get("detected_probes", []))


if __name__ == "__main__":  # pragma: no cover
    main()
