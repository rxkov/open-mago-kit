"""Dark Web Alerts — monitor .onion sites and paste dumps for keyword mentions."""



from core.contracts import ToolBase, ToolMeta, ToolResult
from core.http.client import fetch_json


class DarkwebAlerts(ToolBase):
    def meta(self) -> ToolMeta:
        return ToolMeta(
            name="darkweb_alerts",
            description="Monitor dark web paste sites and onion indexes for brand/keyword mentions",
            input_types=["domain", "keyword", "email"],
            category="dark_web",
        )

    def execute(self, target: str, flags: list[str] | None = None)-> ToolResult:
        findings = []
        score = 0

        # IntelX — dark web + paste search
        intelx = fetch_json(f"https://2.intelx.io/intelligent/search?term={target}&maxresults=10&media=0&sort=2&terminate=[]")
        for item in (intelx.get("records") or [])[:10]:
            findings.append(
                {
                    "source": "intelx",
                    "name": item.get("name", ""),
                    "date": item.get("date", ""),
                    "bucket": item.get("bucket", ""),
                    "media": item.get("media", 0),
                    "type": item.get("type", ""),
                }
            )
            score += 15

        # Ahmia.fi — Tor hidden service search engine
        ahmia = fetch_json(f"https://ahmia.fi/api/search/?q={target}&limit=5")
        for item in (ahmia.get("results") or [])[:5]:
            findings.append(
                {
                    "source": "ahmia",
                    "title": item.get("title", ""),
                    "url": item.get("url", ""),
                    "description": (item.get("description") or "")[:200],
                }
            )
            score += 10

        # Have I Been Pwned — breach check
        hibp = fetch_json(f"https://haveibeenpwned.com/api/v3/breachedaccount/{target}")
        if isinstance(hibp, list):
            for breach in hibp[:5]:
                findings.append(
                    {
                        "source": "hibp",
                        "name": breach.get("Name", ""),
                        "breach_date": breach.get("BreachDate", ""),
                        "data_classes": breach.get("DataClasses", []),
                    }
                )
                score += 20

        score = min(100, score)
        return ToolResult(
            score=score,
            data={"dark_web_hits": len(findings), "findings": findings},
            flags=[f"{len(findings)} dark web mentions found"] + (["BREACH_DETECTED"] if hibp else []),
        )


if __name__ == "__main__":  # pragma: no cover
    DarkwebAlerts().main()  # pragma: no cover
