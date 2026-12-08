"""DNS deep security assessment — findings, scoring, and result building."""

FINDING_META = {
    "DMARC missing — no rejection policy configured": {
        "id": "DNS-DMARC",
        "type": "dmarc_missing",
        "severity": "MEDIUM",
        "description": "DMARC is not configured. Attackers can send spoofed emails appearing to come from your domain, enabling phishing attacks.",
        "remediation": "Add a _dmarc TXT record with p=reject.",
    },
    "DMARC p=none — monitor only, no enforcement": {
        "id": "DNS-DMARC-NONE",
        "type": "dmarc_weak",
        "severity": "LOW",
        "description": "DMARC is in monitor mode only (p=none). No emails are rejected.",
        "remediation": "Change to p=quarantine or p=reject.",
    },
    "DNSSEC not enabled": {
        "id": "DNS-DNSSEC",
        "type": "dnssec_missing",
        "severity": "MEDIUM",
        "description": "DNSSEC cryptographically signs DNS records to prevent spoofing and cache poisoning. Without it, traffic can be redirected by on-path attackers.",
        "remediation": "Enable DNSSEC through your domain registrar or DNS provider.",
    },
    "SPF missing — email spoofing risk": {
        "id": "DNS-SPF",
        "type": "spf_missing",
        "severity": "MEDIUM",
        "description": "No SPF record found. Any server can send email as this domain.",
        "remediation": "Add a v=spf1 TXT record listing authorized mail senders.",
    },
    "SPF softfail (~all) — consider switching to -all (hardfail)": {
        "id": "DNS-SPF-SOFT",
        "type": "spf_weak",
        "severity": "LOW",
        "description": "SPF uses ~all (softfail). Spoofed emails may still be delivered.",
        "remediation": "Change ~all to -all for strict rejection.",
    },
    "SPF allows all senders (+all) — DANGEROUS CONFIGURATION": {
        "id": "DNS-SPF-ALL",
        "type": "spf_open",
        "severity": "HIGH",
        "description": "SPF +all allows any server to send email as this domain.",
        "remediation": "Replace +all with -all immediately.",
    },
}


def assess_security(spf, dmarc, dnssec):
    spf_checks = {
        "": "SPF missing — email spoofing risk",
        "~all": "SPF softfail (~all) — consider switching to -all (hardfail)",
        "+all": "SPF allows all senders (+all) — DANGEROUS CONFIGURATION",
    }
    dmarc_checks = {"": "DMARC missing — no rejection policy configured", "p=none": "DMARC p=none — monitor only, no enforcement"}
    issues = []
    spf_key = "" if not spf else ("~all" if "~all" in spf else ("+all" if "+all" in spf else None))
    if spf_key is not None:
        issues.append(spf_checks[spf_key])
    dmarc_key = "" if not dmarc else ("p=none" if "p=none" in dmarc else None)
    if dmarc_key is not None:
        issues.append(dmarc_checks[dmarc_key])
    if not dnssec:
        issues.append("DNSSEC not enabled")
    return issues


def score_from_issues(issues, record_count):
    issue_score = len(issues) * 15
    recon_score = min(record_count * 2, 30)
    return min(issue_score + recon_score, 100)


def build_findings(issues):
    return [{"title": issue, **FINDING_META[issue]} for issue in issues if issue in FINDING_META]


def build_result_data(domain, records, spf, dmarc, dnssec, issues, record_count):
    return {
        "domain": domain,
        "records": {
            "a": [r["value"] for r in records["a"]],
            "aaaa": [r["value"] for r in records["aaaa"]],
            "mx": [{"preference": r["preference"], "exchange": r["exchange"]} for r in records["mx"]],
            "ns": [r["value"] for r in records["ns"]],
            "txt": [r["value"] for r in records["txt"]],
            "soa": f"{records['soa'][0]['mname']} {records['soa'][0]['rname']}" if records["soa"] else "",
            "cname": [r["value"] for r in records["cname"]],
            "srv": [f"{r['priority']} {r['weight']} {r['port']} {r['target']}" for r in records["srv"]],
        },
        "spf": spf,
        "dmarc": dmarc,
        "dnssec": dnssec,
        "security_issues": issues,
        "record_count": record_count,
    }
