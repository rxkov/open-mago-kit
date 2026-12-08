"""PCAP/PCAPNG summary tool (native parser).

Parses a capture file and returns structured protocol/host indicators.
"""
from __future__ import annotations

from collections import Counter
from pathlib import Path
from typing import Any

from core.contracts import ToolBase, ToolMeta, ToolResult
from net.packet.pcap import parse_pcap


def summarize_capture(data: bytes, *, max_packets: int = 5000) -> dict[str, Any]:
    parsed = parse_pcap(data)
    packets = list(parsed.get("packets", []))[:max_packets]
    proto_counts: Counter[str] = Counter()
    talkers: Counter[str] = Counter()
    dns_queries: Counter[str] = Counter()
    http_hosts: Counter[str] = Counter()
    tls_sni: Counter[str] = Counter()
    conversations: Counter[str] = Counter()

    for pkt in packets:
        proto = str(pkt.get("proto") or "other")
        proto_counts[proto] += 1
        src = pkt.get("src")
        dst = pkt.get("dst")
        if src:
            talkers[str(src)] += 1
        if dst:
            talkers[str(dst)] += 1
        if src and dst:
            conversations[f"{src} -> {dst}"] += 1
        dns = pkt.get("dns") or {}
        for q in dns.get("queries", []) if isinstance(dns, dict) else []:
            name = q.get("name")
            if name:
                dns_queries[str(name).lower()] += 1
        http = pkt.get("http") or {}
        if isinstance(http, dict):
            host = http.get("host") or http.get("headers", {}).get("host")
            if host:
                http_hosts[str(host).lower()] += 1
        tls = pkt.get("tls") or {}
        if isinstance(tls, dict):
            for name in tls.get("sni", []) or []:
                if name:
                    tls_sni[str(name).lower()] += 1

    def top(counter: Counter[str], n: int = 10) -> list[dict[str, Any]]:
        return [{"name": k, "count": v} for k, v in counter.most_common(n)]

    return {
        "format": parsed.get("format"),
        "linktype": parsed.get("linktype"),
        "packet_count": len(packets),
        "total_packets": parsed.get("packet_count", len(packets)),
        "protocols": top(proto_counts),
        "top_talkers": top(talkers),
        "top_conversations": top(conversations),
        "dns_queries": top(dns_queries),
        "http_hosts": top(http_hosts),
        "tls_sni": top(tls_sni),
        "error": parsed.get("error"),
    }


class PcapSummary(ToolBase):
    def meta(self) -> ToolMeta:
        return ToolMeta(
            name="pcap_summary",
            description="Parse PCAP/PCAPNG and summarize protocols, hosts, DNS, HTTP, and TLS SNI",
            input_types=["path", "file"],
            category="network",
            mode="passive",
            credit_cost=5,
        )

    def execute(self, target: str, flags: list[str] | None = None) -> ToolResult:
        flags = ToolBase.normalize_flags(flags)
        max_packets = int(next((f.split("=", 1)[1] for f in flags if f.startswith("--max-packets=")), "5000"))
        path = Path(target).expanduser()
        if not path.exists() or not path.is_file():
            return ToolResult(score=0, flags=["pcap_summary"], data={"error": "file_not_found", "path": str(path)})
        data = path.read_bytes()
        summary = summarize_capture(data, max_packets=max_packets)
        summary["path"] = str(path)
        score = min(summary.get("packet_count", 0), 100)
        findings = summary.get("http_hosts", []) + summary.get("tls_sni", []) + summary.get("dns_queries", [])
        return ToolResult(score=score, flags=["pcap_summary"], data=summary, report={"findings": findings[:20]})


if __name__ == "__main__":  # pragma: no cover
    PcapSummary().main()
