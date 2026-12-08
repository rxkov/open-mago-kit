"""Email header parser for phishing/forensics triage (stdlib email package)."""
from __future__ import annotations

from email import policy
from email.parser import Parser
from pathlib import Path
from typing import Any

from core.contracts import ToolBase, ToolMeta, ToolResult


def parse_email_headers(raw: str) -> dict[str, Any]:
    msg = Parser(policy=policy.default).parsestr(raw)
    received = [str(v) for v in msg.get_all("Received", [])]
    auth = [str(v) for v in msg.get_all("Authentication-Results", [])]
    arc = [str(v) for v in msg.get_all("ARC-Authentication-Results", [])]
    return {
        "from": str(msg.get("From", "")),
        "to": str(msg.get("To", "")),
        "subject": str(msg.get("Subject", "")),
        "date": str(msg.get("Date", "")),
        "message_id": str(msg.get("Message-ID", "")),
        "reply_to": str(msg.get("Reply-To", "")),
        "return_path": str(msg.get("Return-Path", "")),
        "received": received,
        "received_count": len(received),
        "authentication_results": auth,
        "arc_authentication_results": arc,
        "x_mailer": str(msg.get("X-Mailer", "")),
        "content_type": str(msg.get("Content-Type", "")),
    }


class EmailHeaderParse(ToolBase):
    def meta(self) -> ToolMeta:
        return ToolMeta(name="email_header_parse", description="Parse email headers for phishing/forensics triage", input_types=["file", "text"], category="forensics", mode="passive", credit_cost=5)

    def execute(self, target: str, flags: list[str] | None = None)-> ToolResult:
        p = Path(target)
        text = p.read_text(encoding="utf-8", errors="ignore") if p.exists() and p.is_file() else target
        res = parse_email_headers(text)
        return ToolResult(score=0, flags=["email_header_parse"], data=res, report={"findings": [res]})


if __name__ == "__main__":  # pragma: no cover
    EmailHeaderParse().main()
