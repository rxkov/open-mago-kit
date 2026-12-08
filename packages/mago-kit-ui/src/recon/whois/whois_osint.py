"""
whois_osint — WHOIS/RDAP lookup (CLI).
"""

import re
from datetime import UTC, datetime

from core.contracts import ToolBase, ToolMeta, ToolResult
from recon.whois.whois_osint_logic import (
    extract_entities,
    extract_events,
    extract_nameservers,
    fetch_all,
    find_registrant,
)


class WhoisOsintTool(ToolBase):
    def meta(self) -> ToolMeta:
        return ToolMeta(
            name="whois_osint",
            description="WHOIS/RDAP lookup for domains and IPs",
            input_types=["domain", "ip"],
            category="recon",
            estimated_duration=30,
        )

    def execute(self, target: str, flags: list[str] | None = None)-> ToolResult:
        is_ip = bool(re.match(r"^\d{1,3}(\.\d{1,3}){3}$", target) or ":" in target)
        print(f"\n# WHOIS/RDAP - {target}")
        print(f"\n*Executed: {datetime.now(UTC).strftime('%Y-%m-%d %H:%M:%S UTC')}*")

        raw = fetch_all(target, is_ip)
        data = raw.get("rdap_main") or {}
        if not data and is_ip:
            data = raw.get("rdap_br") or raw.get("rdap_arin") or {}

        events = extract_events(data)
        entities = extract_entities(data)
        nameservers = extract_nameservers(data)
        reg = find_registrant(entities)

        print("\n## Registration")
        print(f"- Registrar: {reg['registrar'] or '-'}")
        print(f"- Created: {events.get('registration', events.get('created', '-'))}")
        print(f"- Updated: {events.get('last changed', '-')}")
        print(f"- Expires: {events.get('expiration', events.get('expiry', '-'))}")
        print(f"- Status: {', '.join(data.get('status', [])) or '-'}")

        print("\n## Registrant")
        print(f"- Name: {reg['name'] or '-'}")
        print(f"- Organization: {reg['org'] or '-'}")
        print(f"- Country: {reg['country'] or '-'}")

        network = {}
        if is_ip:
            network = self._print_network(data, raw, entities)
        elif nameservers:
            print("\n## Nameservers")
            for ns in nameservers:
                print(f"- {ns}")

        return ToolResult(
            data={
                "target": target,
                "registrar": reg["registrar"],
                "created": events.get("registration", events.get("created", "")),
                "expires": events.get("expiration", events.get("expiry", "")),
                "updated": events.get("last changed", ""),
                "status": data.get("status", []),
                "registrant_name": reg["name"],
                "registrant_org": reg["org"],
                "registrant_country": reg["country"],
                "nameservers": nameservers,
                **network,
            },
            report={
                "whois_info": {
                    "registrar": reg["registrar"],
                    "registrant_org": reg["org"],
                    "creation_date": events.get("registration", events.get("created", "")),
                    "expiration_date": events.get("expiration", events.get("expiry", "")),
                    "nameservers": nameservers,
                },
            },
        )

    def _print_network(self, data: dict, raw: dict, entities: list[dict]) -> dict:
        ripe = raw.get("ripe", {}).get("data", {})
        cidr = ripe.get("prefix", "") or data.get("handle", "")
        name = data.get("name", "")
        asns = ripe.get("asns", [])
        country = next((e["country"] for e in entities if e.get("country")), "")
        print("\n## Network")
        print(f"- CIDR: {cidr or '-'}")
        start, end = data.get("startAddress", ""), data.get("endAddress", "")
        if start and end:
            print(f"- Range: {start} - {end}")
        print(f"- Name: {name or '-'}")
        print(f"- Country: {country or '-'}")
        asn_str = ", ".join(str(a) for a in asns)
        print(f"- ASN: {asn_str or '-'}")
        return {"network_cidr": cidr, "network_name": name, "network_country": country, "asn": asn_str}


if __name__ == "__main__":  # pragma: no cover
    WhoisOsintTool().main()  # pragma: no cover
