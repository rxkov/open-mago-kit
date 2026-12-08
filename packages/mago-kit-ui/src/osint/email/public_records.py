"""Public Records OSINT — court records, government databases."""



from core.contracts import ToolBase, ToolMeta, ToolResult
from core.http.client import fetch_json


class PublicRecords(ToolBase):
    def meta(self) -> ToolMeta:
        return ToolMeta(
            name="public_records",
            description="Search court records and government public databases",
            input_types=["person", "company", "cpf"],
            category="public_records",
        )

    def execute(self, target: str, flags: list[str] | None = None)-> ToolResult:
        findings = []
        score = 0

        # RECAP / CourtListener — US federal court records
        cl = fetch_json(f"https://www.courtlistener.com/api/rest/v3/search/?q={target}&type=r&format=json")
        results = cl.get("results") or []
        for r in results[:10]:
            findings.append(
                {
                    "source": "courtlistener",
                    "case_name": r.get("caseName", ""),
                    "court": r.get("court", ""),
                    "date_filed": r.get("dateFiled", ""),
                    "docket_number": r.get("docketNumber", ""),
                    "url": f"https://www.courtlistener.com{r.get('absolute_url', '')}",
                }
            )

        # OFAC / Sanctions list check
        ofac = fetch_json(f"https://sanctionssearch.ofac.treas.gov/api/search?name={target}")
        sdn_results = ofac.get("results") or []
        for s in sdn_results[:5]:
            findings.append(
                {
                    "source": "ofac_sanctions",
                    "name": s.get("name", ""),
                    "type": s.get("type", ""),
                    "programs": s.get("programs", []),
                    "remarks": s.get("remarks", ""),
                }
            )
            score += 30  # sanctions hit is high severity

        score = min(100, score + len(findings) * 5)
        return ToolResult(
            score=score,
            data={"court_records": len(results), "sanctions_hits": len(sdn_results), "findings": findings},
            flags=[f"Found {len(findings)} public records"] + (["SANCTIONS_HIT"] if sdn_results else []),
        )


if __name__ == "__main__":  # pragma: no cover
    PublicRecords().main()  # pragma: no cover
