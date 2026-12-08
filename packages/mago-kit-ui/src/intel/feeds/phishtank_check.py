#!/usr/bin/env python3
"""
phishtank_check.py -- Check URL/domain against PhishTank database.
Usage: python3 phishtank_check.py <url_or_domain>
"""



from core.contracts import ToolBase, ToolMeta, ToolResult
from core.http.client import fetch_json


def _check_phishtank(target: str) -> dict:
    """Query PhishTank API for phishing status."""
    url = target if target.startswith("http") else f"http://{target}"
    return fetch_json(
        "https://checkurl.phishtank.com/checkurl/",
        method="POST",
        data={"url": url, "format": "json"},
    )


def _check_urlhaus(target: str) -> dict:
    """Query URLhaus for malware URLs."""
    payload = {"host": target} if "." in target and "/" not in target else {"url": target}
    return fetch_json(
        "https://urlhaus-api.abuse.ch/v1/host/" if "host" in payload else "https://urlhaus-api.abuse.ch/v1/url/",
        method="POST",
        data=payload,
    )


SOURCES = {
    "phishtank": _check_phishtank,
    "urlhaus": _check_urlhaus,
}


class PhishTankCheck(ToolBase):
    def meta(self) -> ToolMeta:
        return ToolMeta(
            name="phishtank_check",
            description="Check URL/domain against PhishTank and URLhaus databases",
            input_types=["url", "domain"],
        )

    def execute(self, target: str, flags: list[str] | None = None)-> ToolResult:
        results = {}
        score = 0

        for name, fn in SOURCES.items():
            try:
                results[name] = fn(target)
            except Exception as e:
                results[name] = {"error": str(e)}

        # Score based on findings
        pt = results.get("phishtank", {})
        if pt.get("results", {}).get("in_database"):
            score += 70
            if pt["results"].get("verified"):
                score += 20

        uh = results.get("urlhaus", {})
        if uh.get("query_status") == "listed":
            score += 60
            threat_type = uh.get("threat", "")
            if "malware" in str(threat_type).lower():
                score += 20

        return ToolResult(
            score=min(score, 100),
            data=results,
            flags=[f for f in ["phishing_detected", "malware_url"] if score > 0][:1] if score > 0 else [],
        )


if __name__ == "__main__":  # pragma: no cover
    PhishTankCheck().main()  # pragma: no cover
