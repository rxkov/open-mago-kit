"""People Search OSINT — aggregated identity resolution from multiple sources."""



from core.contracts import ToolBase, ToolMeta, ToolResult
from core.http.client import fetch_json


class PeopleSearch(ToolBase):
    def meta(self) -> ToolMeta:
        return ToolMeta(
            name="people_search",
            description="Aggregated identity search combining social, email, phone, and public records",
            input_types=["person", "email", "username", "phone"],
            category="identity",
        )

    def execute(self, target: str, flags: list[str] | None = None)-> ToolResult:
        findings = []
        score = 0

        # Determine input type
        is_email = "@" in target
        is_phone = target.replace("+", "").replace("-", "").replace(" ", "").isdigit()

        # Email-based lookup
        if is_email:
            # Hunter.io — email verification + company
            hunter = fetch_json(f"https://api.hunter.io/v2/email-verifier?email={target}")
            data = hunter.get("data") or {}
            if data.get("status"):
                findings.append(
                    {
                        "source": "hunter",
                        "email": target,
                        "status": data.get("status", ""),
                        "score": data.get("score", 0),
                        "first_name": data.get("first_name", ""),
                        "last_name": data.get("last_name", ""),
                        "company": data.get("company", ""),
                    }
                )
                score += 20

            # Gravatar
            import hashlib

            email_hash = hashlib.md5(target.lower().strip().encode()).hexdigest()
            gravatar = fetch_json(f"https://en.gravatar.com/{email_hash}.json")
            if gravatar.get("entry"):
                entry = gravatar["entry"][0]
                findings.append(
                    {
                        "source": "gravatar",
                        "display_name": entry.get("displayName", ""),
                        "profile_url": entry.get("profileUrl", ""),
                        "photos": [p.get("value") for p in entry.get("photos", [])],
                        "accounts": [a.get("shortname") for a in entry.get("accounts", [])],
                    }
                )
                score += 15

        # Username-based lookup
        if not is_email and not is_phone:
            # Namecheck-style availability check
            platforms = ["github", "twitter", "instagram", "linkedin", "reddit", "telegram"]
            findings.append(
                {
                    "source": "username_check",
                    "username": target,
                    "platforms_to_check": platforms,
                    "note": "Use username_hunt tool for deep enumeration",
                }
            )
            score += 10

        # HIBP breach check (works for email)
        if is_email:
            hibp = fetch_json(f"https://haveibeenpwned.com/api/v3/breachedaccount/{target}")
            if isinstance(hibp, list):
                findings.append(
                    {
                        "source": "hibp",
                        "breaches": len(hibp),
                        "breach_names": [b.get("Name") for b in hibp[:5]],
                    }
                )
                score += 25

        score = min(100, score)
        return ToolResult(
            score=score,
            data={"identity_sources": len(findings), "findings": findings},
            flags=[f"{len(findings)} identity sources resolved"],
        )


if __name__ == "__main__":  # pragma: no cover
    PeopleSearch().main()  # pragma: no cover
