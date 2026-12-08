"""subfinder_wrapper — Passive subdomain enumeration via subfinder binary.

Runs subfinder and parses JSONL output into a deduplicated subdomain list
with source breakdown.
"""
from __future__ import annotations

import json

from core.contracts import ToolBase, ToolMeta, ToolResult
from core.process import find_binary, run_cmd

_INSTALL_HINT = "install: go install -v github.com/projectdiscovery/subfinder/v2/cmd/subfinder@latest"


def _parse_jsonl(raw: str) -> tuple[list[str], dict[str, list[str]]]:
    """Parse subfinder JSONL output; return (deduped hosts, source breakdown)."""
    hosts: set[str] = set()
    sources: dict[str, list[str]] = {}
    for line in raw.splitlines():
        line = line.strip()
        if not line:
            continue
        try:  # alchemy-exempt: JSON parse from subprocess output
            obj = json.loads(line)
        except (json.JSONDecodeError, ValueError):
            continue
        host = obj.get("host", "").strip().lower()
        source = obj.get("source", "unknown")
        if host:
            hosts.add(host)
            sources.setdefault(source, [])
            if host not in sources[source]:
                sources[source].append(host)
    return sorted(hosts), sources


class SubfinderWrapper(ToolBase):
    def meta(self) -> ToolMeta:
        return ToolMeta(
            name="subfinder_wrapper",
            description="Passive subdomain enumeration via subfinder — returns deduplicated subdomain list with source breakdown",
            input_types=["domain"],
            category="recon",
            estimated_duration=60,
            mode="passive",
            credit_cost=18,
        )

    def execute(self, target: str, flags: list[str] | None = None)-> ToolResult:
        binary = find_binary("subfinder")
        if not binary:
            print(f"[!] subfinder not found. {_INSTALL_HINT}")
            return ToolResult(
                score=0,
                flags=["tool_missing"],
                data={"status": "tool_missing", "tool": "subfinder", "hint": _INSTALL_HINT},
            )

        raw = run_cmd(
            [binary, "-d", target, "-silent", "-json"],
            timeout=60,
        )
        hosts, sources = _parse_jsonl(raw)
        count = len(hosts)
        score = min(count * 2, 80) if count else 0

        source_summary = {src: len(vals) for src, vals in sources.items()}

        print(f"\n# Subfinder — {target}")
        print(f"\nSubdomains found: **{count}**\n")
        for h in hosts[:100]:
            print(f"- {h}")
        if count > 100:
            print(f"- ... and {count - 100} more")
        if source_summary:
            print("\n## Sources")
            for src, n in sorted(source_summary.items(), key=lambda x: -x[1]):
                print(f"- {src}: {n}")

        return ToolResult(
            score=score,
            flags=["passive_enum", f"subdomains:{count}"],
            data={
                "target": target,
                "subdomain_count": count,
                "subdomains": hosts,
                "sources": source_summary,
                "sources_detail": sources,
            },
            report={"subdomains": hosts},
        )


if __name__ == "__main__":  # pragma: no cover
    SubfinderWrapper().main()  # pragma: no cover
