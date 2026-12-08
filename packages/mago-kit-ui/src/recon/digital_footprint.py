"""Digital Footprint — personal exposure report from public data."""



from core.contracts import ToolBase, ToolMeta, ToolResult
from core.http.client import fetch_json


class DigitalFootprint(ToolBase):
    def meta(self) -> ToolMeta:
        return ToolMeta(
            name="digital_footprint",
            description="Generate a digital footprint report — social accounts, breaches, exposed data",
            input_types=["email", "username", "person"],
            category="identity",
        )

    def execute(self, target: str, flags: list[str] | None = None)-> ToolResult:
        findings = []
        score = 0
        is_email = "@" in target

        # HIBP breach check
        if is_email:
            hibp = fetch_json(f"https://haveibeenpwned.com/api/v3/breachedaccount/{target}")
            if isinstance(hibp, list):
                findings.append(
                    {
                        "source": "hibp",
                        "category": "breaches",
                        "count": len(hibp),
                        "breaches": [b.get("Name") for b in hibp[:10]],
                        "severity": "high" if len(hibp) > 5 else "medium",
                    }
                )
                score += min(30, len(hibp) * 5)

        # Gravatar profile
        if is_email:
            import hashlib

            h = hashlib.md5(target.lower().strip().encode()).hexdigest()
            grav = fetch_json(f"https://en.gravatar.com/{h}.json")
            if grav.get("entry"):
                entry = grav["entry"][0]
                findings.append(
                    {
                        "source": "gravatar",
                        "category": "profile",
                        "display_name": entry.get("displayName", ""),
                        "accounts": [a.get("shortname") for a in entry.get("accounts", [])],
                        "urls": [u.get("value") for u in entry.get("urls", [])],
                    }
                )
                score += 15

        # Username availability (passive check)
        if not is_email:
            platforms = {
                "github": f"https://api.github.com/users/{target}",
                "reddit": f"https://www.reddit.com/user/{target}/about.json",
            }
            for platform, url in platforms.items():
                data = fetch_json(url)
                if data.get("login") or data.get("name") or data.get("data"):
                    findings.append(
                        {
                            "source": platform,
                            "category": "social",
                            "username": target,
                            "exists": True,
                            "profile": data.get("html_url") or data.get("data", {}).get("subreddit", {}).get("url", ""),
                        }
                    )
                    score += 10

        # Summary
        exposure_level = "HIGH" if score > 50 else "MEDIUM" if score > 20 else "LOW"
        findings.append(
            {
                "source": "summary",
                "category": "assessment",
                "exposure_level": exposure_level,
                "total_findings": len(findings),
                "recommendation": "Review and remove unnecessary public data" if score > 30 else "Minimal exposure detected",
            }
        )

        score = min(100, score)
        return ToolResult(
            score=score,
            data={"exposure_level": exposure_level, "findings": findings},
            flags=[f"Digital footprint: {exposure_level} exposure ({len(findings)} sources)"],
        )


if __name__ == "__main__":  # pragma: no cover
    DigitalFootprint().main()  # pragma: no cover
