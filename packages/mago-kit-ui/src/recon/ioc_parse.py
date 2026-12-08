"""Native IOC parser/normalizer (IPs, domains, URLs, emails, hashes, CVEs)."""
from __future__ import annotations

import re
from pathlib import Path
from typing import Any

from core.contracts import ToolBase, ToolMeta, ToolResult

URL_RE = re.compile(r"\bhttps?://[^\s\"'<>]+", re.I)
EMAIL_RE = re.compile(r"\b[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}\b")
IPV4_RE = re.compile(r"\b(?:(?:25[0-5]|2[0-4]\d|1?\d?\d)\.){3}(?:25[0-5]|2[0-4]\d|1?\d?\d)\b")
CVE_RE = re.compile(r"\bCVE-\d{4}-\d{4,7}\b", re.I)
MD5_RE = re.compile(r"\b[a-fA-F0-9]{32}\b")
SHA1_RE = re.compile(r"\b[a-fA-F0-9]{40}\b")
SHA256_RE = re.compile(r"\b[a-fA-F0-9]{64}\b")
DOMAIN_RE = re.compile(r"\b(?:[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?\.)+(?:[a-zA-Z]{2,24})\b")


def _dedupe(items: list[str]) -> list[str]:
    seen = set()
    out = []
    for item in items:
        k = item.lower()
        if k in seen:
            continue
        seen.add(k)
        out.append(item)
    return out


def parse_iocs(text: str) -> dict[str, Any]:
    t = text or ""
    urls = _dedupe([m.rstrip(').,;') for m in URL_RE.findall(t)])
    emails = _dedupe(EMAIL_RE.findall(t))
    ipv4 = _dedupe(IPV4_RE.findall(t))
    cves = _dedupe([m.upper() for m in CVE_RE.findall(t)])
    sha256 = _dedupe([m.lower() for m in SHA256_RE.findall(t)])
    sha1 = _dedupe([m.lower() for m in SHA1_RE.findall(t) if m.lower() not in sha256])
    md5 = _dedupe([m.lower() for m in MD5_RE.findall(t) if m.lower() not in sha1 and m.lower() not in sha256])

    # domains: exclude those that are part of emails/urls already captured more specifically
    email_domains = {e.split('@', 1)[1].lower() for e in emails if '@' in e}
    url_hosts = set()
    for u in urls:
        try:
            host = re.sub(r'^https?://', '', u, flags=re.I).split('/')[0].split(':')[0].lower()
            if host:
                url_hosts.add(host)
        except Exception:
            pass
    raw_domains = [d.lower() for d in DOMAIN_RE.findall(t)]
    domains = []
    for d in raw_domains:
        if d in url_hosts or d in email_domains or d not in ipv4:
            domains.append(d)
    domains = _dedupe(domains)

    iocs = (
        [{"type": "url", "value": v} for v in urls]
        + [{"type": "email", "value": v} for v in emails]
        + [{"type": "ipv4", "value": v} for v in ipv4]
        + [{"type": "domain", "value": v} for v in domains]
        + [{"type": "sha256", "value": v} for v in sha256]
        + [{"type": "sha1", "value": v} for v in sha1]
        + [{"type": "md5", "value": v} for v in md5]
        + [{"type": "cve", "value": v} for v in cves]
    )
    return {
        "urls": urls,
        "emails": emails,
        "ipv4": ipv4,
        "domains": domains,
        "hashes": {"md5": md5, "sha1": sha1, "sha256": sha256},
        "cves": cves,
        "iocs": iocs,
        "count": len(iocs),
        "counts": {
            "urls": len(urls), "emails": len(emails), "ipv4": len(ipv4), "domains": len(domains),
            "md5": len(md5), "sha1": len(sha1), "sha256": len(sha256), "cves": len(cves),
        },
    }


class IocParse(ToolBase):
    def meta(self) -> ToolMeta:
        return ToolMeta(
            name="ioc_parse",
            description="Parse/normalize IOCs from text (URL, domain, IP, email, hash, CVE)",
            input_types=["path", "file", "text"],
            category="recon",
            mode="passive",
            credit_cost=1,
        )

    def execute(self, target: str, flags: list[str] | None = None) -> ToolResult:
        raw = target
        p = Path(target).expanduser()
        if p.exists() and p.is_file():
            raw = p.read_text(encoding="utf-8", errors="replace")
        res = parse_iocs(raw)
        return ToolResult(score=min(res["count"], 100), flags=["ioc_parse"], data=res, report={"findings": res["iocs"][:200]})


if __name__ == "__main__":  # pragma: no cover
    IocParse().main()
