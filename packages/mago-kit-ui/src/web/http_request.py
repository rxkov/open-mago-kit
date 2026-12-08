"""Raw HTTP request/response analysis tool (native, core.http-backed)."""
from __future__ import annotations

from typing import Any

from core.async_exec import gather_limited, run_async
from core.contracts import ToolBase, ToolMeta, ToolResult
from core.http.client import HTTPClient
from core.rate_limit import RateLimiter


def _parse_headers(flags: list[str]) -> dict[str, str]:
    headers: dict[str, str] = {}
    for flag in flags:
        if flag.startswith("--header="):
            raw = flag.split("=", 1)[1]
            if ":" in raw:
                name, value = raw.split(":", 1)
                headers[name.strip()] = value.strip()
    return headers


def analyze_response(result: dict[str, Any]) -> dict[str, Any]:
    headers = {str(k).lower(): str(v) for k, v in (result.get("headers") or {}).items()}
    security = {
        "strict-transport-security": "strict-transport-security" in headers,
        "content-security-policy": "content-security-policy" in headers,
        "x-frame-options": "x-frame-options" in headers,
        "x-content-type-options": "x-content-type-options" in headers,
        "referrer-policy": "referrer-policy" in headers,
        "permissions-policy": "permissions-policy" in headers,
    }
    cookies = result.get("cookies") or []
    cookie_flags = []
    for cookie in cookies:
        cookie_flags.append({
            "name": cookie.get("name"),
            "secure": bool(cookie.get("secure")),
            "has_domain": bool(cookie.get("domain")),
        })
    return {
        "security_headers": security,
        "security_header_count": sum(1 for v in security.values() if v),
        "cookie_count": len(cookies),
        "cookies": cookie_flags,
    }


def perform_request(
    url: str,
    *,
    method: str = "GET",
    headers: dict[str, str] | None = None,
    data: str | None = None,
    timeout: float = 10.0,
    allow_redirects: bool = True,
    rate: float = 0.0,
    proxy: str | None = None,
) -> dict[str, Any]:
    limiter = RateLimiter(rate) if rate and rate > 0 else None
    client = HTTPClient(timeout=timeout, proxy=proxy, rate_limiter=limiter, retries=0)
    result = client.request_detailed(
        method,
        url,
        headers=headers,
        data=data,
        timeout=timeout,
        allow_redirects=allow_redirects,
        proxy=proxy,
    )
    result["analysis"] = analyze_response(result) if result.get("ok") else {}
    result["rate_limit"] = {"enabled": bool(limiter), "rate_per_second": rate}
    return result


def perform_requests(
    urls: list[str],
    *,
    method: str = "GET",
    headers: dict[str, str] | None = None,
    timeout: float = 10.0,
    allow_redirects: bool = True,
    rate: float = 0.0,
    proxy: str | None = None,
    concurrency: int = 5,
) -> list[dict[str, Any]]:
    """Fetch multiple URLs with bounded async concurrency."""

    async def worker(url: str) -> dict[str, Any]:
        return await __import__("asyncio").to_thread(
            perform_request,
            url,
            method=method,
            headers=headers,
            timeout=timeout,
            allow_redirects=allow_redirects,
            rate=rate,
            proxy=proxy,
        )

    results = run_async(gather_limited(urls, worker, limit=concurrency, return_exceptions=True))
    normalized: list[dict[str, Any]] = []
    for url, item in zip(urls, results, strict=True):
        if isinstance(item, Exception):
            normalized.append({"ok": False, "url": url, "error": str(item)})
        else:
            normalized.append(item)
    return normalized


class HttpRequest(ToolBase):
    def meta(self) -> ToolMeta:
        return ToolMeta(
            name="http_request",
            description="Native HTTP request engine with structured response/redirect/cookie/TLS/timing analysis",
            input_types=["url"],
            category="web",
            mode="active",
            credit_cost=5,
        )

    def execute(self, target: str, flags: list[str] | None = None) -> ToolResult:
        flags = ToolBase.normalize_flags(flags)
        method = next((f.split("=", 1)[1].upper() for f in flags if f.startswith("--method=")), "GET")
        timeout = float(next((f.split("=", 1)[1] for f in flags if f.startswith("--timeout=")), "10.0"))
        rate = float(next((f.split("=", 1)[1] for f in flags if f.startswith("--rate=")), "0"))
        proxy = next((f.split("=", 1)[1] for f in flags if f.startswith("--proxy=")), None)
        data = next((f.split("=", 1)[1] for f in flags if f.startswith("--data=")), None)
        allow_redirects = "--no-redirects" not in flags
        concurrency = int(next((f.split("=", 1)[1] for f in flags if f.startswith("--concurrency=")), "5"))
        headers = _parse_headers(flags)
        extra_urls = [f.split("=", 1)[1] for f in flags if f.startswith("--url=")]
        urls = [target, *extra_urls]
        if len(urls) > 1:
            results = perform_requests(
                urls,
                method=method,
                headers=headers,
                timeout=timeout,
                allow_redirects=allow_redirects,
                rate=rate,
                proxy=proxy,
                concurrency=concurrency,
            )
            ok = sum(1 for r in results if r.get("ok"))
            return ToolResult(
                score=min(ok * 20, 100),
                flags=["http_request", "batch"],
                data={"results": results, "count": len(results), "ok": ok},
                report={"findings": results},
            )
        res = perform_request(
            target,
            method=method,
            headers=headers,
            data=data,
            timeout=timeout,
            allow_redirects=allow_redirects,
            rate=rate,
            proxy=proxy,
        )
        score = 100 if res.get("ok") else 0
        return ToolResult(score=score, flags=["http_request"], data=res, report={"findings": [res]})


if __name__ == "__main__":  # pragma: no cover
    HttpRequest().main()
