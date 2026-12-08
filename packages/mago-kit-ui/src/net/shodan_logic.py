"""
shodan_logic — Shodan Scanner core logic.
"""

import json
import os
import random
import time
from pathlib import Path
from typing import Any

try:
    import shodan
except ImportError:
    shodan = None  # type: ignore


class ShodanScanner:
    def __init__(self, api_key: str | None = None) -> None:
        if not api_key:
            api_key = os.environ.get("SHODAN_API_KEY")
        if not api_key:
            raise ValueError("SHODAN_API_KEY not set in environment")
        if shodan is None:
            raise ImportError(
                "shodan package is required for Shodan scanning. Install with: pip install mago-kit[intel]"
            )
        self.api = shodan.Shodan(api_key)
        self.request_count = 0
        self.last_request_time = 0.0
        self.min_request_interval = 1.1
        self.user_agents: list[str] = [
            "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
            "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36",
            "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)",
        ]

    def _throttle(self) -> None:
        elapsed = time.time() - self.last_request_time
        if elapsed < self.min_request_interval:
            time.sleep(self.min_request_interval - elapsed)
        self.last_request_time = time.time()
        self.request_count += 1

    def _headers(self) -> dict[str, str]:
        return {"User-Agent": random.choice(self.user_agents), "Accept": "application/json"}

    def scan_ip(self, ip: str, use_tor: bool = False) -> dict[str, Any]:
        self._throttle()
        print(f"[*] Scanning {ip} via Shodan...")
        try:
            host = self.api.host(ip)
            return {
                "ip": ip,
                "ports": host.get("ports", []),
                "org": host.get("org", "N/A"),
                "os": host.get("os", "N/A"),
                "services": [
                    {"port": p, "product": s.get("product"), "version": s.get("version")}
                    for p, s in zip(host.get("ports", []), host.get("data", []), strict=False)
                ],
                "vulns": host.get("vulns", {}),
                "last_update": host.get("last_update"),
            }
        except shodan.APIError as e:
            return {"ip": ip, "error": str(e)}

    def scan_cidr(self, cidr: str, max_hosts: int = 256) -> list[dict[str, Any]]:
        import ipaddress

        results: list[dict[str, Any]] = []
        net = ipaddress.ip_network(cidr, strict=False)
        hosts = list(net.hosts())[:max_hosts]
        print(f"[*] Scanning {len(hosts)} hosts from {cidr}...")
        for h in hosts:
            result = self.scan_ip(str(h))
            results.append(result)
            time.sleep(random.uniform(0.5, 2.0))
        return results

    def search(self, query: str, limit: int = 100, facets: str = "") -> list[dict[str, Any]]:
        self._throttle()
        print(f"[*] Searching Shodan: {query}")
        try:
            results = self.api.search(query, limit=limit, facets=facets)
            return results.get("matches", [])
        except shodan.APIError as e:
            print(f"[!] Shodan error: {e}")
            return []

    def search_vulnerabilities(self, cve: str) -> list[dict[str, Any]]:
        self._throttle()
        print(f"[*] Searching vulnerable hosts for {cve}...")
        try:
            results = self.api.search(f"vuln:{cve}", limit=100)
            return results.get("matches", [])
        except shodan.APIError as e:
            print(f"[!] Shodan error: {e}")
            return []

    def export_json(self, data: list[dict[str, Any]], filename: Path) -> None:
        with open(filename, "w") as f:
            json.dump(data, f, indent=2, default=str)
        print(f"[+] Results saved to {filename}")

    def summary(self, data: list[dict[str, Any]]) -> str:
        ips = len(data)
        ports: set[int] = set()
        products: set[str] = set()
        vulns: set[str] = set()
        for d in data:
            if "error" in d:
                continue
            ports.update(s.get("port") for s in d.get("services", []))
            products.update(s.get("product") for s in d.get("services", []) if s.get("product"))
            vulns.update(d.get("vulns", {}).keys())
        return f"Targets: {ips} | Ports: {len(ports)} | Products: {len(products)} | CVEs: {len(vulns)}"
