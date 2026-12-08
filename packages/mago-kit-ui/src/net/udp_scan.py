"""Native UDP port probe (bounded, no raw sockets).

UDP is ambiguous without ICMP: a timeout means open|filtered. A recv response
or an explicit ICMP port-unreachable (surfaced as ConnectionRefused) means
closed or responsive. This tool reports the observed state honestly.
"""
from __future__ import annotations

import socket
from concurrent.futures import ThreadPoolExecutor, as_completed
from typing import Any

from core.contracts import ToolBase, ToolMeta, ToolResult

TOP_UDP_PORTS = [53, 67, 68, 69, 123, 137, 138, 161, 162, 500, 514, 520, 1900, 4500, 5353]

# Minimal payloads to elicit responses from common services.
_PROBES: dict[int, bytes] = {
    53: b"\x12\x34\x01\x00\x00\x01\x00\x00\x00\x00\x00\x00\x00",  # DNS header-ish
    123: b"\x1b" + b"\0" * 47,  # NTP
    161: b"0\x26\x02\x01\x01\x04\x06public\xa0\x19\x02\x04",  # SNMP-ish
    1900: b"M-SEARCH * HTTP/1.1\r\nHOST:239.255.255.250:1900\r\nMAN:\"ssdp:discover\"\r\nST:ssdp:all\r\nMX:1\r\n\r\n",
}


def parse_ports(spec: str) -> list[int]:
    ports: set[int] = set()
    for part in spec.split(","):
        part = part.strip()
        if not part:
            continue
        if "-" in part:
            a, b = part.split("-", 1)
            for p in range(int(a), int(b) + 1):
                if 1 <= p <= 65535:
                    ports.add(p)
        else:
            p = int(part)
            if 1 <= p <= 65535:
                ports.add(p)
    return sorted(ports)


def probe_udp(host: str, port: int, timeout: float = 1.0, payload: bytes | None = None) -> dict[str, Any]:
    payload = payload if payload is not None else _PROBES.get(port, b"\r\n")
    sock = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
    sock.settimeout(timeout)
    try:
        sock.sendto(payload, (host, port))
        data, _addr = sock.recvfrom(1024)
        return {
            "port": port,
            "state": "open",
            "reason": "udp-response",
            "bytes": len(data),
            "banner": data[:120].decode("utf-8", errors="replace").strip(),
        }
    except ConnectionRefusedError:
        return {"port": port, "state": "closed", "reason": "icmp-port-unreachable", "bytes": 0, "banner": ""}
    except TimeoutError:
        return {"port": port, "state": "open|filtered", "reason": "timeout", "bytes": 0, "banner": ""}
    except OSError as exc:
        return {"port": port, "state": "error", "reason": str(exc), "bytes": 0, "banner": ""}
    finally:
        sock.close()


def scan_udp(target: str, ports: list[int], timeout: float = 1.0, workers: int = 50) -> dict[str, Any]:
    results: list[dict[str, Any]] = []

    def work(port: int) -> dict[str, Any]:
        return probe_udp(target, port, timeout=timeout)

    with ThreadPoolExecutor(max_workers=max(1, workers)) as ex:
        futs = [ex.submit(work, p) for p in ports]
        for fut in as_completed(futs):
            results.append(fut.result())

    results.sort(key=lambda x: x["port"])
    counts = {"open": 0, "open_filtered": 0, "closed": 0, "error": 0}
    for row in results:
        state = row["state"]
        if state == "open":
            counts["open"] += 1
        elif state == "open|filtered":
            counts["open_filtered"] += 1
        elif state == "closed":
            counts["closed"] += 1
        else:
            counts["error"] += 1
    return {
        "target": target,
        "protocol": "udp",
        "results": results,
        "counts": {**counts, "scanned": len(ports)},
    }


class UdpScan(ToolBase):
    def meta(self) -> ToolMeta:
        return ToolMeta(
            name="udp_scan",
            description="Native UDP port probe with service payloads (open/open|filtered/closed)",
            input_types=["ip", "domain", "host"],
            category="network",
            mode="active",
            credit_cost=18,
        )

    def execute(self, target: str, flags: list[str] | None = None) -> ToolResult:
        flags = ToolBase.normalize_flags(flags)
        spec = next((f.split("=", 1)[1] for f in flags if f.startswith("--ports=")), None)
        ports = parse_ports(spec) if spec else list(TOP_UDP_PORTS)
        timeout = float(next((f.split("=", 1)[1] for f in flags if f.startswith("--timeout=")), "1.0"))
        res = scan_udp(target, ports, timeout=timeout)
        score = min((res["counts"]["open"] + res["counts"]["open_filtered"]) * 5, 100)
        return ToolResult(score=score, flags=["udp_scan"], data=res, report={"findings": [r for r in res["results"] if r["state"] != "closed"]})


if __name__ == "__main__":  # pragma: no cover
    UdpScan().main()
