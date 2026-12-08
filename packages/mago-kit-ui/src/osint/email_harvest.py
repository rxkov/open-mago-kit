"""Email and host harvesting from text/content (theHarvester/Metagoofil-inspired extraction, native)."""
from __future__ import annotations

import re
from pathlib import Path
from typing import Any

from core.contracts import ToolBase, ToolMeta, ToolResult
from core.http.client import HTTPClient

EMAIL_RE = re.compile(r"\b[a-zA-Z0-9._%+\-]+@([a-zA-Z0-9.\-]+\.[a-zA-Z]{2,})\b")
HOST_RE = re.compile(r"\b(?:[a-zA-Z0-9](?:[a-zA-Z0-9\-]{0,61}[a-zA-Z0-9])?\.)+[a-zA-Z]{2,}\b")


def harvest_emails(text: str, domain: str | None = None) -> dict[str, Any]:
    emails = sorted({m.group(0).lower() for m in EMAIL_RE.finditer(text)})
    hosts = sorted({m.group(0).lower() for m in HOST_RE.finditer(text)})
    if domain:
        d = domain.lower().strip()
        emails = [e for e in emails if e.endswith("@" + d) or e.endswith("." + d)]
        hosts = [h for h in hosts if h == d or h.endswith("." + d)]
    return {"emails": emails, "hosts": hosts, "email_count": len(emails), "host_count": len(hosts)}


class EmailHarvest(ToolBase):
    def meta(self) -> ToolMeta:
        return ToolMeta(name="email_harvest", description="Extract emails and hosts from text or files (theHarvester/Metagoofil-inspired)", input_types=["file", "text", "domain"], category="osint", mode="passive", credit_cost=5)

    def execute(self, target: str, flags: list[str] | None = None) -> ToolResult:
        flags = ToolBase.normalize_flags(flags)
        domain = next((f.split("=", 1)[1] for f in flags if f.startswith("--domain=")), None)
        text = target
        p = Path(target)
        if p.exists() and p.is_file():
            text = p.read_text(encoding="utf-8", errors="ignore")
        elif target.startswith(("http://", "https://")):
            try:
                r = HTTPClient(timeout=10, user_agent="mago-kit/0.1").request_raw("GET", target)
                text = r.text if r.status_code else ""
                domain = domain or target.split('/')[2]
            except Exception:
                text = ""
        res = harvest_emails(text, domain=domain)
        return ToolResult(score=min(res["email_count"] * 10 + res["host_count"], 100), flags=["email_harvest"], data=res, report={"findings": [{"email": e} for e in res["emails"][:200]]})


if __name__ == "__main__":  # pragma: no cover
    EmailHarvest().main()
