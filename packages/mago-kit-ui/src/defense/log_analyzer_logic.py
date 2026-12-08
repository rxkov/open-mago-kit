"""log_analyzer_logic — nginx access log analysis for attack patterns."""

import re
from collections import Counter, defaultdict

from core.process import ProcessError, run_process

SCANNER_UA_PATTERNS = [
    r"curl/",
    r"python-requests/",
    r"httpx/",
    r"Go-http-client",
    r"Wget/",
    r"nmap",
    r"nikto",
    r"sqlmap",
    r"dirbuster",
    r"gobuster",
    r"ffuf",
    r"wfuzz",
    r"nuclei",
    r"zgrab",
    r"masscan",
    r"tecnomancer",
    r"scrapy",
    r"bot",
]
FUZZING_PATTERNS = [
    r"\.env",
    r"\.git",
    r"/wp-admin",
    r"/wp-login",
    r"/phpmyadmin",
    r"/admin",
    r"/backup",
    r"\.sql",
    r"\.bak",
    r"/api/.*\.\.",
    r"/etc/passwd",
    r"<script",
    r"%3Cscript",
    r"union.*select",
    r"' or '",
    r"--",
    r"/shell",
    r"/cmd",
    r"\.php",
]
MITRE_TECHNIQUES = {
    "scanner_ua": {"id": "T1595.002", "name": "Active Scanning: Vulnerability Scanning"},
    "enumeration": {"id": "T1046", "name": "Network Service Discovery"},
    "fuzzing": {"id": "T1190", "name": "Exploit Public-Facing Application"},
    "high_rate": {"id": "T1498", "name": "Network Denial of Service"},
    "path_traversal": {"id": "T1083", "name": "File and Directory Discovery"},
}
LOG_RE = re.compile(
    r"(?P<ip>\S+) \S+ \S+ \[(?P<time>[^\]]+)\] "
    r'"(?P<method>\S+) (?P<path>\S+) \S+" '
    r"(?P<status>\d+) (?P<size>\d+) "
    r'"(?P<referer>[^"]*)" "(?P<ua>[^"]*)"'
)


def parse_log(path, tail=10000):
    entries = []
    try:
        with open(path, errors="replace") as f:
            for line in f.readlines()[-tail:] if tail else f.readlines():
                m = LOG_RE.match(line.strip())
                if m:
                    entries.append(m.groupdict())
    except FileNotFoundError:
        print(f"[!] Log file not found: {path}")
    except PermissionError:
        print(f"[!] Permission denied: {path} (try running with sudo)")
        try:
            result = run_process(["sudo", "tail", f"-{tail}", path], timeout=10)
            if result.returncode == 0:
                for line in result.stdout.splitlines():
                    m = LOG_RE.match(line.strip())
                    if m:
                        entries.append(m.groupdict())
                print(f"[+] Read {len(entries)} entries via sudo")
        except ProcessError as exc:
            print(f"[!] Sudo fallback also failed: {exc}")
    return entries


def analyze(entries):
    if not entries:
        return {
            "error": "No log entries to analyze",
            "total_requests": 0,
            "unique_ips": 0,
            "error_rate": 0,
            "detected_probes": [],
            "suspicious_ip_count": 0,
            "mitre_techniques": [],
            "score": 0,
            "summary": "No log entries to analyze.",
        }
    ip_counts = Counter(e["ip"] for e in entries)
    ip_paths, ip_uas, ip_statuses = defaultdict(list), defaultdict(set), defaultdict(Counter)
    for e in entries:
        ip_paths[e["ip"]].append(e["path"])
        ip_uas[e["ip"]].add(e["ua"])
        ip_statuses[e["ip"]][e["status"]] += 1
    detected_probes = []
    mitre_techniques = set()
    for ip, count in ip_counts.most_common(50):
        indicators, ip_score = [], 0
        for ua in ip_uas[ip]:
            for pattern in SCANNER_UA_PATTERNS:
                if re.search(pattern, ua, re.I):
                    indicators.append(f"Scanner UA: {ua[:80]}")
                    ip_score += 20
                    mitre_techniques.add("scanner_ua")
                    break
        if count > 100:
            indicators.append(f"High rate: {count} requests")
            ip_score += min(30, count // 10)
            mitre_techniques.add("high_rate")
        unique_paths = len(set(ip_paths[ip]))
        if unique_paths > 20:
            indicators.append(f"Endpoint enumeration: {unique_paths} unique paths")
            ip_score += min(25, unique_paths // 2)
            mitre_techniques.add("enumeration")
        fuzz_hits, fuzz_examples = 0, []
        for path in ip_paths[ip]:
            for pattern in FUZZING_PATTERNS:
                if re.search(pattern, path, re.I):
                    fuzz_hits += 1
                    if len(fuzz_examples) < 5:
                        fuzz_examples.append(path[:100])
                    break
        if fuzz_hits > 0:
            indicators.append(f"Fuzzing patterns: {fuzz_hits} hits ({', '.join(fuzz_examples[:3])})")
            ip_score += min(30, fuzz_hits * 5)
            mitre_techniques.add("fuzzing")
        error_count = sum(c for s, c in ip_statuses[ip].items() if s.startswith(("4", "5")))
        if error_count > 10 and error_count / count > 0.5:
            indicators.append(f"High error rate: {error_count}/{count} ({round(error_count / count * 100)}%)")
            ip_score += 15
            mitre_techniques.add("path_traversal")
        if indicators:
            detected_probes.append(
                {
                    "ip": ip,
                    "request_count": count,
                    "unique_paths": unique_paths,
                    "indicators": indicators,
                    "score": min(100, ip_score),
                    "status_distribution": dict(ip_statuses[ip]),
                }
            )
    detected_probes.sort(key=lambda p: p["score"], reverse=True)
    total_score = min(100, max((p["score"] for p in detected_probes), default=0))
    total_requests, unique_ips = len(entries), len(ip_counts)
    error_rate = sum(1 for e in entries if e["status"].startswith(("4", "5"))) / max(total_requests, 1) * 100
    mitre_list = [MITRE_TECHNIQUES[t] for t in mitre_techniques if t in MITRE_TECHNIQUES]
    return {
        "total_requests": total_requests,
        "unique_ips": unique_ips,
        "error_rate": round(error_rate, 1),
        "detected_probes": detected_probes[:20],
        "suspicious_ip_count": len(detected_probes),
        "mitre_techniques": mitre_list,
        "score": total_score,
        "summary": f"Analyzed {total_requests} requests from {unique_ips} IPs. Found {len(detected_probes)} suspicious sources.",
    }
