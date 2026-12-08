"""subdomain_enum_core -- Subdomain enumeration toolkit logic."""

from __future__ import annotations

import concurrent.futures
import os
import time

from core.dns import resolve as dns_resolve

try:
    import requests
except ImportError:
    requests = None  # type: ignore


class SubdomainEnumerator:
    def __init__(self, shodan_key=None, vt_key=None) -> None:
        self.shodan_key = shodan_key or os.environ.get("SHODAN_API_KEY")
        self.vt_key = vt_key or os.environ.get("VT_API_KEY")
        self.session = requests.Session() if requests else None
        if self.session:
            self.session.headers.update({"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36"})
        self.results: set[str] = set()

    def parse_crtsh(self, target):
        subdomain_set: set[str] = set()
        if not self.session:
            return subdomain_set
        try:
            url = f"https://crt.sh/?q=%.{target}&output=json"
            resp = self.session.get(url, timeout=30)
            if resp.status_code == 200:
                for entry in resp.json():
                    name = entry.get("name_value", "")
                    for sub in name.split("\n"):
                        sub = sub.strip().lower()
                        if sub and sub != target.lower():
                            subdomain_set.add(sub)
        except Exception as e:
            print(f"[!] crt.sh error: {e}")
        return subdomain_set

    def parse_virustotal(self, target):
        subdomain_set: set[str] = set()
        if not self.vt_key or not self.session:
            return subdomain_set
        try:
            url = f"https://www.virustotal.com/api/v3/domains/{target}/subdomains"
            resp = self.session.get(url, headers={"x-apikey": self.vt_key}, timeout=30)
            if resp.status_code == 200:
                for item in resp.json().get("data", []):
                    sub = item.get("id", "").lower()
                    if sub and sub != target.lower():
                        subdomain_set.add(sub)
        except Exception as e:
            print(f"[!] VirusTotal error: {e}")
        return subdomain_set

    def parse_shodan(self, target):
        subdomain_set: set[str] = set()
        if not self.shodan_key or not self.session:
            return subdomain_set
        try:
            url = f"https://api.shodan.io/dns/domain/{target}"
            resp = self.session.get(url, params={"key": self.shodan_key}, timeout=30)
            if resp.status_code == 200:
                subdomain_set.update(sub.lower() for sub in resp.json().get("subdomains", []))
        except Exception as e:
            print(f"[!] Shodan DNS error: {e}")
        return subdomain_set

    def dns_bruteforce(self, target, wordlist=None, threads=50):
        subdomain_set: set[str] = set()
        default_wordlist = [
            "www",
            "mail",
            "ftp",
            "admin",
            "blog",
            "dev",
            "test",
            "api",
            "staging",
            "vpn",
            "gitlab",
            "jenkins",
            "ci",
            "status",
            "shop",
            "secure",
            "portal",
            "cdn",
            "static",
            "assets",
            "proxy",
            "internal",
            "db",
            "database",
            "backup",
            "ns1",
            "mx",
        ]
        wordlist = wordlist or default_wordlist

        def check_subdomain(word):
            sub = f"{word}.{target}"
            res = dns_resolve(sub, "A")
            if res.records:
                return sub, str(res.records[0].get("value", ""))
            return None, None

        with concurrent.futures.ThreadPoolExecutor(max_workers=threads) as executor:
            futures = {executor.submit(check_subdomain, w): w for w in wordlist}
            for future in concurrent.futures.as_completed(futures):
                sub, _ip = future.result()
                if sub:
                    subdomain_set.add(sub)
        return subdomain_set

    def resolve_all(self, subdomains):
        resolved = {}
        for sub in subdomains:
            for rdtype in ("A", "AAAA"):
                res = dns_resolve(sub, rdtype)
                if res.records:
                    resolved[sub] = [str(r.get("value", "")) for r in res.records if r.get("value")]
                    break
        return resolved

    def detect_wildcard(self, target):
        test_sub = f"_wildcard_{time.time()}.{target}"
        try:
            self.resolver.resolve(test_sub, "A")
            return True
        except Exception as exc:
            if exc.__class__.__name__ == "NXDOMAIN":
                return False
            return False
