"""Native WHOIS/RDAP-like raw text parser (best-effort structured fields)."""
from __future__ import annotations

import re
from pathlib import Path
from typing import Any

from core.contracts import ToolBase, ToolMeta, ToolResult

_FIELD_PATTERNS = {
    "domain": [r"^Domain Name:\s*(.+)$", r"^domain:\s*(.+)$"],
    "registrar": [r"^Registrar:\s*(.+)$", r"^registrar:\s*(.+)$"],
    "registrar_url": [r"^Registrar URL:\s*(.+)$"],
    "creation_date": [r"^Creation Date:\s*(.+)$", r"^created:\s*(.+)$", r"^Registered on:\s*(.+)$"],
    "updated_date": [r"^Updated Date:\s*(.+)$", r"^last-modified:\s*(.+)$"],
    "expiry_date": [r"^Registry Expiry Date:\s*(.+)$", r"^Expiry Date:\s*(.+)$", r"^paid-till:\s*(.+)$", r"^Expiration Date:\s*(.+)$"],
    "status": [r"^Domain Status:\s*(.+)$", r"^status:\s*(.+)$"],
    "name_server": [r"^Name Server:\s*(.+)$", r"^nserver:\s*(.+)$"],
    "registrant_org": [r"^Registrant Organization:\s*(.+)$", r"^org:\s*(.+)$"],
    "registrant_country": [r"^Registrant Country:\s*(.+)$", r"^country:\s*(.+)$"],
    "dnssec": [r"^DNSSEC:\s*(.+)$"],
}


def parse_whois_text(text: str) -> dict[str, Any]:
    lines = (text or "").replace("\r\n", "\n").split("\n")
    fields: dict[str, Any] = {}
    statuses: list[str] = []
    name_servers: list[str] = []
    emails: list[str] = []
    email_re = re.compile(r"[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}")

    for line in lines:
        s = line.strip()
        if not s or s.startswith("%") or s.startswith("#"):
            continue
        for email in email_re.findall(s):
            e = email.lower()
            if e not in emails:
                emails.append(e)
        for key, patterns in _FIELD_PATTERNS.items():
            for pat in patterns:
                m = re.match(pat, s, flags=re.IGNORECASE)
                if not m:
                    continue
                val = m.group(1).strip()
                if key == "status":
                    statuses.append(val)
                elif key == "name_server":
                    ns = val.lower().rstrip(".")
                    if ns not in name_servers:
                        name_servers.append(ns)
                elif key not in fields:
                    fields[key] = val
                break

    return {
        "domain": fields.get("domain"),
        "registrar": fields.get("registrar"),
        "registrar_url": fields.get("registrar_url"),
        "creation_date": fields.get("creation_date"),
        "updated_date": fields.get("updated_date"),
        "expiry_date": fields.get("expiry_date"),
        "statuses": statuses,
        "name_servers": name_servers,
        "registrant_org": fields.get("registrant_org"),
        "registrant_country": fields.get("registrant_country"),
        "dnssec": fields.get("dnssec"),
        "emails": emails[:20],
        "field_count": len([k for k, v in fields.items() if v]) + len(statuses) + len(name_servers),
    }


class WhoisParse(ToolBase):
    def meta(self) -> ToolMeta:
        return ToolMeta(
            name="whois_parse",
            description="Parse raw WHOIS text into structured fields (native)",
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
        res = parse_whois_text(raw)
        return ToolResult(score=min(res["field_count"] * 5, 100), flags=["whois_parse"], data=res, report={"findings": [res]})


if __name__ == "__main__":  # pragma: no cover
    WhoisParse().main()
