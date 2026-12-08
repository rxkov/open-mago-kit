"""subdomain_enum_core -- Subdomain enumeration toolkit."""

import json
import time

from recon.recon_core import SubdomainEnumerator


def enumerate_subdomains(target, sources=None, wordlist=None, brute=False):
    sources = sources or ["crt"]
    enumerator = SubdomainEnumerator()
    all_subs: set[str] = set()
    is_wildcard = enumerator.detect_wildcard(target)
    if is_wildcard:
        print(f"[*] Wildcard DNS detected for {target}")
    if "crt" in sources:
        print("[*] Querying crt.sh...")
        all_subs.update(enumerator.parse_crtsh(target))
        time.sleep(1)
    if "vt" in sources:
        print("[*] Querying VirusTotal...")
        all_subs.update(enumerator.parse_virustotal(target))
        time.sleep(1)
    if "shodan" in sources:
        print("[*] Querying Shodan...")
        all_subs.update(enumerator.parse_shodan(target))
        time.sleep(1)
    if brute:
        print("[*] Running DNS bruteforce...")
        all_subs.update(enumerator.dns_bruteforce(target, wordlist))
    filtered = {s for s in all_subs if target in s}
    resolved = enumerator.resolve_all(filtered)
    return {
        "target": target,
        "subdomains": list(filtered),
        "resolved": resolved,
        "wildcard": is_wildcard,
        "total": len(filtered),
        "resolved_count": len(resolved),
    }


def print_results(data):
    print(f"\n[*] Target: {data['target']}")
    print(f"[*] Total subdomains: {data['total']} | Resolved: {data['resolved_count']}")
    if data.get("wildcard"):
        print("[!] Wildcard DNS detected - some results may be interpolated")
    print("\nResolved endpoints:")
    for sub, ips in sorted(data["resolved"].items()):
        print(f"  {sub} -> {', '.join(ips)}")
    unresolved = data["total"] - data["resolved_count"]
    if unresolved > 0:
        print(f"\n[!] {unresolved} subdomains could not be resolved (may be offline)")


def export_json(data, filename):
    with open(filename, "w") as f:
        json.dump(data, f, indent=2, default=str)
    print(f"[+] Results saved to {filename}")
