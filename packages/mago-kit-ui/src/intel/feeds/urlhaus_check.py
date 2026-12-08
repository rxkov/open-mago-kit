#!/usr/bin/env python3
"""
urlhaus_check.py -- Check URL/domain/host against URLhaus malware database.
Usage: python3 urlhaus_check.py <url_or_domain>
"""



from core.contracts import ToolBase, ToolMeta, ToolResult
from core.http.client import fetch_json

SOURCES = {
    "host": lambda t: fetch_json("https://urlhaus-api.abuse.ch/v1/host/", method="POST", data={"host": t}),
    "payload": lambda t: fetch_json("https://urlhaus-api.abuse.ch/v1/payload/", method="POST", data={"md5_hash": t}) if len(t) == 32 else {},
}


class URLhausCheck(ToolBase):
    def meta(self) -> ToolMeta:
        return ToolMeta(
            name="urlhaus_check",
            description="Check host/domain against URLhaus malware URL database",
            input_types=["domain", "ip", "url"],
        )

    def execute(self, target: str, flags: list[str] | None = None)-> ToolResult:
        host = target.rsplit("://", maxsplit=1)[-1].split("/", maxsplit=1)[0] if "://" in target else target
        result = SOURCES["host"](host) or {}

        found_urls = result.get("urls") or []
        query_status = result.get("query_status") or ""

        # Only a real hit counts as malware. An empty / unauthorized / error answer is not a finding.
        if not found_urls:
            status = "clean" if query_status == "no_results" else ("error" if result.get("error") else "unknown")
            return ToolResult(
                score=0,
                data={"host": host, "status": status, "url_count": 0, "active_count": 0, "urls": [], "tags": []},
            )

        url_count = len(found_urls)
        active = [u for u in found_urls if u.get("url_status") == "online"]
        score = min(30 + url_count * 10 + (30 if active else 0), 100)

        return ToolResult(
            score=score,
            data={
                "host": host,
                "status": query_status or "listed",
                "url_count": url_count,
                "active_count": len(active),
                "urls": found_urls[:10],
                "tags": list({t for u in found_urls for t in (u.get("tags") or "").split(",") if t}),
            },
            flags=["malware_host"] if url_count else [],
        )


if __name__ == "__main__":  # pragma: no cover
    URLhausCheck().main()  # pragma: no cover
