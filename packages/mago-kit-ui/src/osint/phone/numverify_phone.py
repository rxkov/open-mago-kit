#!/usr/bin/env python3
"""
numverify_phone.py -- Phone number validation and carrier lookup via NumVerify API.
Requires NUMVERIFY_API_KEY env var (free tier: 100 requests/month).
Usage: python3 numverify_phone.py <phone_number>
"""

import os

from core.contracts import ToolBase, ToolMeta, ToolResult
from core.http.client import fetch_json

NUMVERIFY_KEY = os.environ.get("NUMVERIFY_API_KEY", "")


def _validate_phone(number: str) -> dict:
    if not NUMVERIFY_KEY:
        return {"error": "NUMVERIFY_API_KEY not set"}
    # NumVerify free tier uses HTTP (not HTTPS)
    return fetch_json(
        f"http://apilayer.net/api/validate?access_key={NUMVERIFY_KEY}&number={number}&format=1",
        timeout=10,
    )


class NumverifyPhone(ToolBase):
    def meta(self) -> ToolMeta:
        return ToolMeta(
            name="numverify_phone",
            description="Phone number validation, carrier and location lookup via NumVerify",
            input_types=["phone"],
            category="osint",
            estimated_duration=8,
        )

    def execute(self, target: str, flags: list[str] | None = None)-> ToolResult:
        # Strip common formatting
        clean = target.replace(" ", "").replace("-", "").replace("(", "").replace(")", "")
        if not clean.startswith("+"):
            clean = f"+{clean}"

        data = _validate_phone(clean)

        if data.get("error"):
            return ToolResult(
                score=0,
                data={"phone": target, "status": "error", "error": str(data.get("error"))},
            )

        valid = data.get("valid", False)
        carrier = data.get("carrier", "")
        line_type = data.get("line_type", "")
        country = data.get("country_name", "")
        location = data.get("location", "")
        country_code = data.get("country_code", "")

        score = 10 if valid else 0
        result_flags = []
        if valid:
            result_flags.append("phone_valid")
        if line_type == "mobile":
            result_flags.append("mobile")
        if line_type == "voip":
            result_flags.append("voip")
            score += 5

        return ToolResult(
            score=score,
            data={
                "phone": target,
                "normalized": clean,
                "status": "valid" if valid else "invalid",
                "valid": valid,
                "carrier": carrier,
                "line_type": line_type,
                "country": country,
                "country_code": country_code,
                "location": location,
                "international_format": data.get("international_format", ""),
                "local_format": data.get("local_format", ""),
            },
            flags=result_flags,
        )


if __name__ == "__main__":  # pragma: no cover
    NumverifyPhone().main()  # pragma: no cover
