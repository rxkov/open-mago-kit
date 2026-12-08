"""Minimal PCAP summary parser (pcap/dpkt/Scapy-inspired subset, native stdlib).

Supports classic PCAP (little/big endian). Summarizes packet count, sizes,
linktype, and basic Ethernet/IPv4/IPv6/TCP/UDP counts.
"""
from __future__ import annotations

import struct
from pathlib import Path
from typing import Any

from core.contracts import ToolBase, ToolMeta, ToolResult

PCAP_MAGICS = {
    b"\xd4\xc3\xb2\xa1": "<",  # little endian
    b"\xa1\xb2\xc3\xd4": ">",  # big endian
    b"\x4d\x3c\xb2\xa1": "<",  # little endian ns-res
    b"\xa1\xb2\x3c\x4d": ">",  # big endian ns-res
}


def parse_pcap(path: str | Path) -> dict[str, Any]:
    p = Path(path)
    data = p.read_bytes()
    if len(data) < 24:
        return {"path": str(p), "error": "too small", "packets": 0}
    magic = data[:4]
    endian = PCAP_MAGICS.get(magic)
    if not endian:
        return {"path": str(p), "error": "unsupported pcap magic", "packets": 0}
    # global header: magic, major, minor, thiszone, sigfigs, snaplen, network
    gh = struct.unpack(endian + "IHHIIII", data[:24])
    snaplen, network = gh[5], gh[6]
    off = 24
    packets = 0
    total_bytes = 0
    ip4 = ip6 = tcp = udp = other_l3 = 0
    while off + 16 <= len(data):
        _ts_sec, _ts_frac, incl_len, _orig_len = struct.unpack(endian + "IIII", data[off:off + 16])
        off += 16
        if incl_len > len(data) - off:
            break
        pkt = data[off:off + incl_len]
        off += incl_len
        packets += 1
        total_bytes += incl_len
        # Ethernet linktype 1
        if network == 1 and len(pkt) >= 14:
            ethertype = struct.unpack("!H", pkt[12:14])[0]
            if ethertype == 0x0800 and len(pkt) >= 14 + 20:
                ip4 += 1
                proto = pkt[14 + 9]
                if proto == 6:
                    tcp += 1
                elif proto == 17:
                    udp += 1
            elif ethertype == 0x86DD and len(pkt) >= 14 + 40:
                ip6 += 1
                nh = pkt[14 + 6]
                if nh == 6:
                    tcp += 1
                elif nh == 17:
                    udp += 1
            else:
                other_l3 += 1
    return {
        "path": str(p),
        "snaplen": snaplen,
        "linktype": network,
        "packets": packets,
        "total_bytes": total_bytes,
        "ipv4": ip4,
        "ipv6": ip6,
        "tcp": tcp,
        "udp": udp,
        "other_l3": other_l3,
    }


class PcapSummary(ToolBase):
    def meta(self) -> ToolMeta:
        return ToolMeta(
            name="pcap_summary",
            description="Parse PCAP and summarize packets/protocols (native subset)",
            input_types=["file", "path", "pcap"],
            category="forensics",
            mode="passive",
            credit_cost=5,
        )

    def execute(self, target: str, flags: list[str] | None = None)-> ToolResult:
        res = parse_pcap(target)
        return ToolResult(score=0 if res.get("error") else min(res.get("packets", 0), 100), flags=["pcap_summary"], data=res, report={"findings": [{"pcap": res}]})


if __name__ == "__main__":  # pragma: no cover
    PcapSummary().main()
