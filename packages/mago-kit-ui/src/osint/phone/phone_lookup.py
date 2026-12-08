"""Phone Number OSINT — carrier, location, VOIP detection."""



from core.contracts import ToolBase, ToolMeta, ToolResult
from core.http.client import fetch_json


class PhoneLookup(ToolBase):
    def meta(self) -> ToolMeta:
        return ToolMeta(
            name="phone_lookup",
            description="Carrier lookup, caller ID, VOIP detection for phone numbers",
            input_types=["phone"],
            category="identity",
        )

    def execute(self, target: str, flags: list[str] | None = None)-> ToolResult:
        findings = []
        score = 0
        clean = target.replace(" ", "").replace("-", "").replace("(", "").replace(")", "")

        # Numverify — carrier + location
        nv = fetch_json(f"http://apilayer.net/api/validate?number={clean}")
        if nv.get("valid"):
            findings.append(
                {
                    "source": "numverify",
                    "valid": True,
                    "country": nv.get("country_name", ""),
                    "location": nv.get("location", ""),
                    "carrier": nv.get("carrier", ""),
                    "line_type": nv.get("line_type", ""),
                }
            )
            score += 20
            if nv.get("line_type") == "voip":
                score += 15
                findings[-1]["voip_detected"] = True

        # Phone number format analysis
        findings.append(
            {
                "source": "format_analysis",
                "input": target,
                "cleaned": clean,
                "length": len(clean),
                "starts_with_plus": clean.startswith("+"),
                "country_code_guess": clean[1:3] if clean.startswith("+") else "unknown",
            }
        )

        # HLR lookup via abstract API (free tier)
        hlr = fetch_json(f"https://phonevalidation.abstractapi.com/v1/?phone={clean}")
        if hlr.get("valid"):
            findings.append(
                {
                    "source": "abstractapi",
                    "valid": hlr.get("valid"),
                    "type": hlr.get("type", ""),
                    "carrier": hlr.get("carrier", ""),
                    "country": hlr.get("country", {}).get("name", ""),
                }
            )
            score += 15

        score = min(100, score)
        return ToolResult(
            score=score,
            data={"valid": nv.get("valid", False), "findings": findings},
            flags=[f"Phone: {nv.get('carrier', 'unknown')} ({nv.get('line_type', 'unknown')})"],
        )


if __name__ == "__main__":  # pragma: no cover
    PhoneLookup().main()  # pragma: no cover
