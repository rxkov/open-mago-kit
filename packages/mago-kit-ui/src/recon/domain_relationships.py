"""Build domain relationship graph from structured inputs (native)."""
from __future__ import annotations

import json
from pathlib import Path
from typing import Any

from core.contracts import ToolBase, ToolMeta, ToolResult
from recon.ioc_parse import parse_iocs


def _add_rel(rels: list[dict[str, str]], seen: set[tuple[str, str, str]], src: str, rel: str, dst: str) -> None:
    src = (src or "").strip().lower()
    dst = (dst or "").strip()
    rel = (rel or "").strip()
    if not src or not dst or not rel:
        return
    key = (src, rel, dst.lower())
    if key in seen:
        return
    seen.add(key)
    rels.append({"source": src, "relation": rel, "target": dst})


def build_domain_relationships(data: dict[str, Any], domain: str | None = None) -> dict[str, Any]:
    root = (domain or data.get("domain") or data.get("target") or "").strip().lower()
    rels: list[dict[str, str]] = []
    seen: set[tuple[str, str, str]] = set()

    # direct DNS-like fields
    for ip in data.get("ips", []) or []:
        _add_rel(rels, seen, root, "resolves_to", str(ip))
    for ns in data.get("name_servers", []) or data.get("nameservers", []) or []:
        _add_rel(rels, seen, root, "uses_ns", str(ns))
    for mx in data.get("mx", []) or data.get("mx_records", []) or []:
        if isinstance(mx, dict):
            _add_rel(rels, seen, root, "uses_mx", str(mx.get("host") or mx.get("exchange") or mx))
        else:
            _add_rel(rels, seen, root, "uses_mx", str(mx))
    for txt in data.get("txt", []) or []:
        _add_rel(rels, seen, root, "has_txt", str(txt))

    # subdomains / related hosts
    for sub in data.get("subdomains", []) or []:
        _add_rel(rels, seen, root, "has_subdomain", str(sub))
    for item in data.get("related_domains", []) or []:
        _add_rel(rels, seen, root, "related_domain", str(item))

    # cert SANs
    cert = data.get("cert") if isinstance(data.get("cert"), dict) else {}
    for san in (data.get("san") or cert.get("san") or []):
        _add_rel(rels, seen, root, "cert_san", str(san))
    if cert.get("issuer"):
        _add_rel(rels, seen, root, "cert_issuer", str(cert.get("issuer")))

    # whois
    if data.get("registrar"):
        _add_rel(rels, seen, root, "registered_with", str(data.get("registrar")))
    if data.get("registrant_org"):
        _add_rel(rels, seen, root, "registrant_org", str(data.get("registrant_org")))

    # emails / urls / iocs found in arbitrary text blob
    blob = json.dumps(data, ensure_ascii=False)
    iocs = parse_iocs(blob)
    for email in iocs.get("emails", []):
        _add_rel(rels, seen, root, "related_email", email)
    for u in iocs.get("urls", []):
        _add_rel(rels, seen, root, "related_url", u)

    nodes = {root} if root else set()
    for r in rels:
        nodes.add(r["source"].lower())
        nodes.add(str(r["target"]).lower())
    nodes.discard("")

    return {
        "domain": root or None,
        "node_count": len(nodes),
        "edge_count": len(rels),
        "nodes": sorted(nodes)[:500],
        "relationships": rels[:1000],
    }


class DomainRelationships(ToolBase):
    def meta(self) -> ToolMeta:
        return ToolMeta(
            name="domain_relationships",
            description="Build domain relationship graph from structured JSON inputs (native OSINT aggregation)",
            input_types=["path", "file", "json", "domain"],
            category="recon",
            mode="passive",
            credit_cost=1,
        )

    def execute(self, target: str, flags: list[str] | None = None) -> ToolResult:
        flags = ToolBase.normalize_flags(flags)
        domain = next((f.split("=", 1)[1] for f in flags if f.startswith("--domain=")), None)
        data: dict[str, Any]
        p = Path(target).expanduser()
        if p.exists() and p.is_file():
            data = json.loads(p.read_text(encoding="utf-8", errors="replace"))
            if not isinstance(data, dict):
                data = {"values": data}
        else:
            # treat as domain; build minimal graph
            data = {"domain": target.strip().lower()}
            domain = domain or target.strip().lower()
        res = build_domain_relationships(data, domain=domain)
        return ToolResult(score=min(res["edge_count"], 100), flags=["domain_relationships"], data=res, report={"findings": res["relationships"][:100]})


if __name__ == "__main__":  # pragma: no cover
    DomainRelationships().main()
