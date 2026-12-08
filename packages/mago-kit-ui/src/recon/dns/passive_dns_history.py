#!/usr/bin/env python3
"""passive_dns_history.py -- Passive DNS history for a domain.

Sources:
  - OTX AlienVault (free, no auth)
  - SecurityTrails  (requires SECURITYTRAILS_API_KEY env var)
"""

import json
import os
import sys
from datetime import UTC, datetime

from recon.dns.dns_core import (
    fetch_otx_passive_dns,
    fetch_securitytrails_passive_dns,
    merge_records,
)


def run_passive_dns_history(domain: str) -> None:

    api_key = os.environ.get("SECURITYTRAILS_KEY", "")

    print(f"\n# Passive DNS History -- {domain}")
    print(f"\n*Executado em: {datetime.now(UTC).strftime('%Y-%m-%d %H:%M:%S UTC')}*")
    print(f"\n*Fontes: OTX AlienVault{'+ SecurityTrails' if api_key else ' (SecurityTrails: sem chave)'}*")

    all_records: list[dict] = []

    print("\n*Consultando OTX AlienVault...*")
    otx_records = fetch_otx_passive_dns(domain)
    all_records.extend(otx_records)
    print(f"  OTX: {len(otx_records)} registros")

    if api_key:
        print("\n*Consultando SecurityTrails...*")
        st_records = fetch_securitytrails_passive_dns(domain, api_key)
        all_records.extend(st_records)
        print(f"  SecurityTrails: {len(st_records)} registros")

    records = merge_records(all_records)

    if not records:
        print("\nNenhum registro encontrado.")
        result_json = {"domain": domain, "records": [], "total": 0}
        print(f"\nRESULT_JSON: {json.dumps(result_json)}")
        return

    unique_ips = sorted({r["ip"] for r in records})
    sources_count: dict[str, int] = {}
    for r in records:
        sources_count[r["source"]] = sources_count.get(r["source"], 0) + 1

    print("\n## Summary")
    print(f"- Registros totais: {len(records)}")
    print(f"- IPs unicos: {len(unique_ips)}")
    for src, cnt in sources_count.items():
        print(f"- {src}: {cnt}")

    print("\n## Timeline de Resolucoes")
    print("| IP | First Seen | Last Seen | Source |")
    print("|---|---|---|---|")
    for r in records:
        print(f"| {r['ip']} | {r['first_seen'] or '--'} | {r['last_seen'] or '--'} | {r['source']} |")

    print("\n## IPs Historicos")
    for ip in unique_ips:
        print(f"- {ip}")

    result_json = {"domain": domain, "records": records, "total": len(records)}
    print(f"\nRESULT_JSON: {json.dumps(result_json)}")


if __name__ == "__main__":  # pragma: no cover
    if len(sys.argv) < 2:  # pragma: no cover
        print("Uso: python3 passive_dns_history.py <domain>")  # pragma: no cover
        sys.exit(1)  # pragma: no cover
    run_passive_dns_history(sys.argv[1])  # pragma: no cover
