#!/usr/bin/env python3
"""
hibp_breach.py -- Check email against Have I Been Pwned breach database.
Uses the free, unauthenticated breachedaccount endpoint (v3 public).
Usage: python3 hibp_breach.py <email>
"""



from core.contracts import ToolBase, ToolMeta, ToolResult
from core.http.client import fetch_json


def _check_breaches(email: str) -> list:
    """Query HIBP breached account API (truncated, no API key needed)."""
    data = fetch_json(
        f"https://haveibeenpwned.com/api/v3/breachedaccount/{email}?truncateResponse=true",
        timeout=10,
    )
    # API returns list on hit, empty dict on miss
    return data if isinstance(data, list) else []


def _get_breach_details(name: str) -> dict:
    """Get details for a specific breach."""
    return fetch_json(f"https://haveibeenpwned.com/api/v3/breach/{name}", timeout=8)


class HIBPBreach(ToolBase):
    def meta(self) -> ToolMeta:
        return ToolMeta(
            name="hibp_breach",
            description="Check email against Have I Been Pwned breach database",
            input_types=["email"],
            category="osint",
            estimated_duration=10,
        )

    def execute(self, target: str, flags: list[str] | None = None)-> ToolResult:
        breaches = _check_breaches(target)

        if not breaches:
            return ToolResult(
                score=0,
                data={"email": target, "status": "clean", "breach_count": 0, "breaches": []},
            )

        breach_names = [b.get("Name", "") for b in breaches]

        # Score: 20 base + 5 per breach, capped at 80
        score = min(20 + len(breaches) * 5, 80)

        return ToolResult(
            score=score,
            data={
                "email": target,
                "status": "breached",
                "breach_count": len(breaches),
                "breaches": breach_names[:20],
            },
            flags=["hibp_breached", f"breach_count:{len(breaches)}"],
        )


if __name__ == "__main__":  # pragma: no cover
    HIBPBreach().main()  # pragma: no cover
