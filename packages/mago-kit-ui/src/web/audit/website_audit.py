"""Website Audit — performance, SEO, security, accessibility quick scan."""



from core.contracts import ToolBase, ToolMeta, ToolResult
from core.http.client import fetch_json


class WebsiteAudit(ToolBase):
    def meta(self) -> ToolMeta:
        return ToolMeta(
            name="website_audit",
            description="Quick audit: security headers, TLS, DNS, tech stack, basic SEO signals",
            input_types=["domain", "url"],
            category="audit",
        )

    def execute(self, target: str, flags: list[str] | None = None)-> ToolResult:
        findings = []
        score = 0

        # Mozilla Observatory — security headers
        obs = fetch_json(f"https://http-observatory.security.mozilla.org/api/v1/analyze?host={target}")
        if obs.get("grade"):
            findings.append(
                {
                    "source": "mozilla_observatory",
                    "grade": obs.get("grade", ""),
                    "score": obs.get("score", 0),
                    "tests_passed": obs.get("tests_passed", 0),
                    "tests_failed": obs.get("tests_failed", 0),
                }
            )
            obs_score = obs.get("score", 0)
            score += min(30, obs_score // 3)

        # Google PageSpeed Insights (no API key needed for basic)
        psi = fetch_json(f"https://www.googleapis.com/pagespeedonline/v5/runPagespeed?url=https://{target}&strategy=mobile")
        lh = (psi.get("lighthouseResult") or {}).get("categories") or {}
        for cat_name, cat_data in lh.items():
            findings.append(
                {
                    "source": "lighthouse",
                    "category": cat_name,
                    "score": round((cat_data.get("score") or 0) * 100),
                }
            )

        # SSL Labs (quick check)
        ssl = fetch_json(f"https://api.ssllabs.com/api/v3/analyze?host={target}&fromCache=on&maxAge=24")
        ep = (ssl.get("endpoints") or [{}])[0]
        grade = ep.get("grade") or ""
        # Only count a real grade. Still-analyzing (DNS/IN_PROGRESS) or empty
        # grades must not be reported as a finding (false "0 then A+" jumps).
        if grade:
            findings.append(
                {
                    "source": "ssllabs",
                    "grade": grade,
                    "has_warnings": ep.get("hasWarnings", False),
                    "is_exceptional": ep.get("isExceptional", False),
                }
            )
            ssl_scores = {"A+": 30, "A": 25, "B": 15, "C": 5, "D": 0, "F": 0}
            score += ssl_scores.get(grade, 0)

        score = min(100, score)
        return ToolResult(
            score=score,
            data={"audit_sources": len(findings), "findings": findings},
            flags=[f"Website audit: {len(findings)} checks completed"],
        )


if __name__ == "__main__":  # pragma: no cover
    WebsiteAudit().main()  # pragma: no cover
