"""Parse Nmap XML / Masscan JSON scan outputs into normalized findings (native).

Adapter/parser for network scan ingestion pipelines; no scanner execution.
"""
from __future__ import annotations

import json
from pathlib import Path
from typing import Any
from xml.etree import ElementTree as ET

from core.contracts import ToolBase, ToolMeta, ToolResult


def parse_nmap_xml(text: str) -> dict[str, Any]:
    root = ET.fromstring(text)
    hosts = []
    for host in root.findall("host"):
        addr = None
        for a in host.findall("address"):
            if a.get("addrtype") in {"ipv4", "ipv6"}:
                addr = a.get("addr")
                break
        if not addr:
            a = host.find("address")
            addr = a.get("addr") if a is not None else None
        ports = []
        for p in host.findall(".//port"):
            state_el = p.find("state")
            svc_el = p.find("service")
            ports.append({
                "port": int(p.get("portid", "0")),
                "protocol": p.get("protocol", "tcp"),
                "state": state_el.get("state") if state_el is not None else None,
                "service": svc_el.get("name") if svc_el is not None else None,
                "product": svc_el.get("product") if svc_el is not None else None,
                "version": svc_el.get("version") if svc_el is not None else None,
            })
        hosts.append({"host": addr, "ports": ports, "open_ports": [p for p in ports if p.get("state") == "open"]})
    return {"format": "nmap_xml", "hosts": hosts, "host_count": len(hosts), "open_port_count": sum(len(h["open_ports"]) for h in hosts)}


def parse_masscan_json(text: str) -> dict[str, Any]:
    # Masscan -oJ produces JSON array, sometimes with trailing comma issues
    text = text.strip()
    if text.endswith(",]"):
        text = text[:-2] + "]"
    data = json.loads(text)
    hosts = []
    for item in data if isinstance(data, list) else [data]:
        ip = item.get("ip")
        ports = []
        for p in item.get("ports", []):
            ports.append({
                "port": int(p.get("port", 0)),
                "protocol": p.get("proto", "tcp"),
                "state": p.get("status", "open"),
                "service": None,
            })
        hosts.append({"host": ip, "ports": ports, "open_ports": [p for p in ports if p.get("state") == "open"]})
    return {"format": "masscan_json", "hosts": hosts, "host_count": len(hosts), "open_port_count": sum(len(h["open_ports"]) for h in hosts)}


def parse_scan_file(path: str | Path) -> dict[str, Any]:
    p = Path(path)
    text = p.read_text(encoding="utf-8", errors="ignore")
    stripped = text.lstrip()
    if stripped.startswith("<"):
        return parse_nmap_xml(text)
    if stripped.startswith("[") or stripped.startswith("{"):
        return parse_masscan_json(text)
    raise ValueError("unsupported scan format (expected Nmap XML or Masscan JSON)")


class ScanParse(ToolBase):
    def meta(self) -> ToolMeta:
        return ToolMeta(name="scan_parse", description="Parse Nmap XML or Masscan JSON outputs into normalized host/port findings", input_types=["file", "path"], category="network", mode="passive", credit_cost=5)

    def execute(self, target: str, flags: list[str] | None = None)-> ToolResult:
        res = parse_scan_file(target)
        return ToolResult(score=min(res["open_port_count"], 100), flags=["scan_parse", res["format"]], data=res, report={"findings": [{"host": h["host"], "open_ports": h["open_ports"]} for h in res["hosts"][:200]]})


if __name__ == "__main__":  # pragma: no cover
    ScanParse().main()
