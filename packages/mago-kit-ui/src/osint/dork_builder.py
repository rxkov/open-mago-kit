"""Dork/query builder for OSINT (GitDorker/xnldorker-inspired, native).

Generates categorized search dorks for GitHub, Google, and other engines without
executing them. Useful for reconnaissance workflows and pipeline inputs.
"""
from __future__ import annotations

from typing import Any

from core.contracts import ToolBase, ToolMeta, ToolResult

GITHUB_SECRET_PATTERNS = [
    "filename:.env", "filename:.npmrc _auth", "filename:.dockercfg auth",
    "filename:id_rsa", "filename:id_dsa", "extension:pem private",
    "extension:ppk private", "filename:wp-config.php", "filename:.htpasswd",
    "filename:credentials aws_access_key_id", "filename:.s3cfg",
    "extension:sql mysql dump", "extension:sql password",
    "filename:.git-credentials", "filename:.bash_history",
]

GOOGLE_DORK_TEMPLATES = [
    'site:{d} ext:env | ext:sql | ext:bak | ext:old | ext:log',
    'site:{d} inurl:admin | inurl:login | inurl:dashboard',
    'site:{d} intitle:"index of" "backup"',
    'site:{d} ext:pdf | ext:doc | ext:xlsx "confidential"',
    'site:{d} inurl:api | inurl:graphql | inurl:swagger',
    'site:{d} "api_key" | "apikey" | "secret_key"',
]


def build_dorks(target: str, kind: str = "domain") -> dict[str, Any]:
    t = target.strip()
    d = t.replace("https://", "").replace("http://", "").split("/")[0]
    org = d.split(".")[0]
    github = [f'{p} "{d}"' for p in GITHUB_SECRET_PATTERNS]
    github += [f'org:{org} "{d}" password', f'org:{org} "{d}" api_key']
    google = [tpl.format(d=d, t=t, org=org) for tpl in GOOGLE_DORK_TEMPLATES]
    wayback_hint = f"https://web.archive.org/cdx/search/cdx?url=*.{d}/*&output=text&fl=original&collapse=urlkey"
    shodan = [f'hostname:{d}', f'ssl.cert.subject.cn:{d}', f'http.title:"{org}"']
    return {
        "target": t,
        "kind": kind,
        "domain": d,
        "dorks": {
            "github": github,
            "google": google,
            "shodan": shodan,
        },
        "endpoints": {"wayback_cdx": wayback_hint},
        "count": len(github) + len(google) + len(shodan),
    }


class DorkBuilder(ToolBase):
    def meta(self) -> ToolMeta:
        return ToolMeta(
            name="dork_builder",
            description="Generate GitHub/Google/Shodan dorks for a target (GitDorker/xnldorker-inspired)",
            input_types=["domain", "org", "keyword"],
            category="osint",
            mode="passive",
            credit_cost=5,
        )

    def execute(self, target: str, flags: list[str] | None = None)-> ToolResult:
        res = build_dorks(target)
        return ToolResult(score=min(res["count"], 100), flags=["dork_builder"], data=res, report={"findings": [{"engine": k, "count": len(v)} for k, v in res["dorks"].items()]})


if __name__ == "__main__":  # pragma: no cover
    DorkBuilder().main()
