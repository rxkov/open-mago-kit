#!/usr/bin/env python3
"""
vulners_search.py — Search Vulners for CVEs, exploits, and security advisories.

Usage:
  python3 vulners_search.py CVE-2021-44228
  python3 vulners_search.py "Apache Log4j"
  python3 vulners_search.py nginx --software
"""

from __future__ import annotations

import argparse
import json
import os
import sys
from pathlib import Path

_SRC = Path(__file__).resolve().parents[2]
if str(_SRC) not in sys.path:
    sys.path.insert(0, str(_SRC))

from core.http.client import fetch_json, fetch_json_detailed  # noqa: E402
from core.intel_cache import cache_get, cache_set  # noqa: E402

VULNERS_SEARCH = "https://vulners.com/api/v3/search/lucene/"
VULNERS_CVE = "https://vulners.com/api/v3/search/id/"
VULNERS_SOFTWARE = "https://vulners.com/api/v3/burp/software/"


def search_vulners(query: str, api_key: str | None = None) -> dict:
    """Search Vulners database."""
    cached = cache_get("vulners", query)
    if cached:
        return cached

    url = f"{VULNERS_SEARCH}?query={query}&size=50"
    if api_key:
        url += f"&apiKey={api_key}"

    data = fetch_json(url, timeout=15)

    if data and data.get("result") == "OK":
        cache_set("vulners", query, data, "vuln")

    return data


def get_cve(cve_id: str, api_key: str | None = None) -> dict:
    """Get CVE details."""
    cached = cache_get("vulners_cve", cve_id)
    if cached:
        return cached

    data = fetch_json_detailed(VULNERS_CVE, method="POST", data={"id": cve_id}, timeout=15)
    if not isinstance(data, dict) or "_error" in data:
        data = {}

    if data and data.get("result") == "OK":
        cache_set("vulners_cve", cve_id, data, "vuln")

    return data


def software_audit(software: str, version: str = "", api_key: str | None = None) -> dict:
    """Check software for known vulns."""
    data = fetch_json_detailed(
        VULNERS_SOFTWARE,
        method="POST",
        data={"software": software, "version": version, "type": "software"},
        timeout=15,
    )
    return data if isinstance(data, dict) and "_error" not in data else {}


def run_vulners(target: str, software_mode: bool = False) -> dict:
    """Search Vulners for vulnerabilities."""
    api_key = os.environ.get("VULNERS_API_KEY")

    if target.upper().startswith("CVE-"):
        data = get_cve(target.upper(), api_key)

        if not data or data.get("result") != "OK":
            return {"error": "CVE not found", "cve": target}

        cve_data = data.get("data", {}).get("documents", {}).get(target.upper(), {})

        return {
            "cve": target.upper(),
            "title": cve_data.get("title"),
            "description": cve_data.get("description", "")[:500],
            "cvss": cve_data.get("cvss", {}).get("score"),
            "cvss3": cve_data.get("cvss3", {}).get("score"),
            "published": cve_data.get("published"),
            "modified": cve_data.get("modified"),
            "references": cve_data.get("references", [])[:10],
            "exploits": cve_data.get("exploit", []),
            "severity": "CRITICAL" if (cve_data.get("cvss3", {}).get("score") or 0) >= 9.0 else "HIGH",
        }

    data = search_vulners(target, api_key)

    if not data or data.get("result") != "OK":
        return {"error": "No results", "query": target}

    documents = data.get("data", {}).get("search", [])

    vulns = []
    exploits = []

    for doc in documents[:30]:
        entry = {
            "id": doc.get("id"),
            "title": doc.get("title"),
            "type": doc.get("type"),
            "cvss": doc.get("cvss", {}).get("score") if isinstance(doc.get("cvss"), dict) else doc.get("cvss"),
            "published": doc.get("published"),
        }

        if doc.get("type") in ("exploit", "metasploit", "packetstorm"):
            exploits.append(entry)
        else:
            vulns.append(entry)

    return {
        "query": target,
        "total": data.get("data", {}).get("total", 0),
        "vulnerabilities": vulns[:20],
        "exploits": exploits[:10],
        "vuln_count": len(vulns),
        "exploit_count": len(exploits),
        "severity": "HIGH" if exploits else "MEDIUM" if vulns else "INFO",
    }


def main() -> None:
    parser = argparse.ArgumentParser(description="Vulners search")
    parser.add_argument("target", help="CVE ID, software name, or search query")
    parser.add_argument("--software", action="store_true", help="Software audit mode")
    parser.add_argument("--json", action="store_true", help="Output raw JSON")
    args = parser.parse_args()

    data = run_vulners(args.target, args.software)

    if args.json:
        print(json.dumps(data, indent=2))
    else:
        if "error" in data:
            print(f"Error: {data['error']}")
            sys.exit(1)

        if "cve" in data:
            print(f"\n[ VULNERS CVE ] — {data['cve']}")
            print(f"  Title: {data.get('title')}")
            print(f"  CVSS: {data.get('cvss')} / CVSS3: {data.get('cvss3')}")
            print(f"  Published: {data.get('published')}")

            if data.get("exploits"):
                print(f"\n  Exploits available: {len(data['exploits'])}")
        else:
            print(f"\n[ VULNERS ] — {data['query']}")
            print(f"  Total results: {data['total']}")
            print(f"  Vulnerabilities: {data['vuln_count']}")
            print(f"  Exploits: {data['exploit_count']}")

            if data.get("vulnerabilities"):
                print("\n  Top vulnerabilities:")
                for v in data["vulnerabilities"][:5]:
                    print(f"    [{v.get('cvss', '?')}] {v['id']}: {v['title'][:50]}")

            if data.get("exploits"):
                print("\n  Exploits:")
                for e in data["exploits"][:5]:
                    print(f"    {e['id']}: {e['title'][:50]}")


if __name__ == "__main__":  # pragma: no cover
    main()  # pragma: no cover
