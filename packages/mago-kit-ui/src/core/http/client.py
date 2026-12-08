"""Requests-backed HTTP client with bounded retries and explicit proxies.

This module owns outbound HTTP. It validates URL schemes, applies the shared
user agent, and only retries errors classified as retryable.
"""

from __future__ import annotations

import json
import time
from dataclasses import dataclass, field
from typing import Any
from urllib.parse import urlsplit

import requests

from core.consts import USER_AGENT
from core.errors import RetryConfig, classify_error, compute_delay
from core.http.proxy import proxies_for, resolve_proxy
from core.rate_limit import RateLimiter

_ALLOWED_SCHEMES = frozenset({"http", "https"})


class HTTPClientError(RuntimeError):
    """Raised for invalid HTTP client input (e.g. unsupported URL scheme)."""


@dataclass(frozen=True)
class HTTPResult:
    """Status, headers, and body from a single request.

    ``status_code == 0`` means the request failed at the transport layer;
    ``error`` then carries the reason.
    """

    status_code: int
    headers: dict[str, str]
    text: str
    reason: str = ""
    url: str = ""
    error: str = ""


def _validate_url(url: str) -> None:
    scheme = urlsplit(url).scheme.lower()
    if scheme not in _ALLOWED_SCHEMES:
        raise HTTPClientError(f"unsupported URL scheme: {scheme or '<none>'}")


@dataclass
class HTTPClient:
    """Small HTTP client used by tools and compatibility helpers."""

    timeout: float = 8.0
    user_agent: str = USER_AGENT
    retries: int = 2
    verify: bool = True
    proxy: str | None = None
    session: requests.Session | None = None
    rate_limiter: RateLimiter | None = None
    retry_config: RetryConfig = field(
        default_factory=lambda: RetryConfig(
            max_retries=2, base_delay_s=0.5, max_delay_s=5.0, backoff_factor=2.0, jitter=True
        )
    )

    # -- low level ---------------------------------------------------------

    def _request_once(
        self,
        method: str,
        url: str,
        *,
        data: dict[str, Any] | str | None = None,
        form: bool = False,
        headers: dict[str, str] | None = None,
        timeout: float | None = None,
        allow_redirects: bool = True,
        proxy: str | None = None,
    ) -> requests.Response:
        _validate_url(url)
        if self.rate_limiter is not None:
            self.rate_limiter.wait()
        request_headers = {
            "User-Agent": self.user_agent,
            **{str(k): str(v) for k, v in (headers or {}).items()},
        }
        effective_proxy = proxy if proxy is not None else self.proxy
        kwargs: dict[str, Any] = {
            "timeout": timeout if timeout is not None else self.timeout,
            "allow_redirects": allow_redirects,
            "proxies": proxies_for(resolve_proxy(effective_proxy)),
            "headers": request_headers,
            "verify": self.verify,
        }

        method_upper = method.upper()
        if method_upper == "POST" and data is not None:
            if form:
                kwargs["data"] = data if isinstance(data, (dict, list, tuple)) else str(data)
                request_headers.setdefault("Content-Type", "application/x-www-form-urlencoded")
            elif isinstance(data, (dict, list)):
                kwargs["json"] = data
            else:
                kwargs["data"] = str(data)
                request_headers.setdefault("Content-Type", "application/json")

        sender = self.session.request if self.session is not None else requests.request
        return sender(method_upper, url, **kwargs)

    def _execute(
        self,
        method: str,
        url: str,
        *,
        raise_for_status: bool = True,
        data: dict[str, Any] | str | None = None,
        form: bool = False,
        headers: dict[str, str] | None = None,
        timeout: float | None = None,
        allow_redirects: bool = True,
        proxy: str | None = None,
    ) -> requests.Response:
        last_error: Exception | None = None
        attempts = max(0, int(self.retries)) + 1

        for attempt in range(attempts):
            try:
                response = self._request_once(
                    method,
                    url,
                    data=data,
                    form=form,
                    headers=headers,
                    timeout=timeout,
                    allow_redirects=allow_redirects,
                    proxy=proxy,
                )
                if raise_for_status:
                    response.raise_for_status()
                return response
            except (requests.RequestException, HTTPClientError, OSError, ValueError) as exc:
                last_error = exc
                retryable = classify_error(str(exc)).retryable
                if not retryable or attempt == attempts - 1:
                    break
                time.sleep(compute_delay(attempt, self.retry_config))

        if last_error is None:  # pragma: no cover - attempts >= 1 guarantees a value
            raise HTTPClientError(f"no attempt executed for {method} {url}")
        raise last_error

    # -- public helpers ----------------------------------------------------

    def request(self, method: str, url: str, **kwargs: Any) -> requests.Response:
        """Perform a request, raising on transport/HTTP errors."""
        return self._execute(method, url, **kwargs)

    def request_raw(
        self,
        method: str,
        url: str,
        *,
        data: dict[str, Any] | str | None = None,
        form: bool = False,
        headers: dict[str, str] | None = None,
        timeout: float | None = None,
        allow_redirects: bool = True,
        proxy: str | None = None,
    ) -> HTTPResult:
        """Perform a request and capture status, headers, and body.

        Transport failures return ``HTTPResult(0, {}, "", error=...)`` instead of
        raising, so callers can distinguish "no response" from an HTTP error.
        """
        _validate_url(url)
        try:
            response = self._execute(
                method,
                url,
                raise_for_status=False,
                data=data,
                form=form,
                headers=headers,
                timeout=timeout,
                allow_redirects=allow_redirects,
                proxy=proxy,
            )
        except (requests.RequestException, HTTPClientError, OSError, ValueError) as exc:
            return HTTPResult(status_code=0, headers={}, text="", error=str(exc))
        return HTTPResult(
            status_code=int(response.status_code),
            headers={str(k).lower(): str(v) for k, v in response.headers.items()},
            text=response.text or "",
            reason=response.reason or "",
            url=str(getattr(response, "url", "") or url),
        )

    def request_detailed(
        self,
        method: str,
        url: str,
        *,
        data: dict[str, Any] | str | None = None,
        form: bool = False,
        headers: dict[str, str] | None = None,
        timeout: float | None = None,
        allow_redirects: bool = True,
        proxy: str | None = None,
        max_body_preview: int = 2048,
    ) -> dict[str, Any]:
        """Return structured request/response analysis for a single URL."""
        _validate_url(url)
        started = time.monotonic()
        try:
            response = self._execute(
                method,
                url,
                raise_for_status=False,
                data=data,
                form=form,
                headers=headers,
                timeout=timeout,
                allow_redirects=allow_redirects,
                proxy=proxy,
            )
        except (requests.RequestException, HTTPClientError, OSError, ValueError) as exc:
            return {
                "ok": False,
                "url": url,
                "method": method.upper(),
                "error": str(exc),
                "elapsed_ms": round((time.monotonic() - started) * 1000, 2),
            }

        elapsed_ms = round((time.monotonic() - started) * 1000, 2)
        history = []
        for hop in getattr(response, "history", []) or []:
            history.append(
                {
                    "status": int(hop.status_code),
                    "url": str(getattr(hop, "url", "")),
                    "location": hop.headers.get("Location", ""),
                }
            )
        cookies = []
        for cookie in getattr(response, "cookies", []) or []:
            cookies.append(
                {
                    "name": cookie.name,
                    "value": cookie.value,
                    "domain": cookie.domain,
                    "path": cookie.path,
                    "secure": bool(cookie.secure),
                }
            )

        body = response.text or ""
        content_type = response.headers.get("Content-Type", "")
        tls_info = None
        final_url = str(getattr(response, "url", "") or url)
        if final_url.lower().startswith("https://"):
            tls_info = {"scheme": "https", "verified": bool(self.verify)}

        return {
            "ok": True,
            "url": url,
            "final_url": final_url,
            "method": method.upper(),
            "status": int(response.status_code),
            "reason": response.reason or "",
            "elapsed_ms": elapsed_ms,
            "headers": {str(k).lower(): str(v) for k, v in response.headers.items()},
            "cookies": cookies,
            "redirect_chain": history,
            "redirect_count": len(history),
            "content_type": content_type,
            "content_length": len(response.content or b""),
            "body_preview": body[:max_body_preview],
            "body_truncated": len(body) > max_body_preview,
            "tls": tls_info,
        }

    def request_json(
        self,
        url: str,
        method: str = "GET",
        data: dict[str, Any] | str | None = None,
        *,
        form: bool = False,
        headers: dict[str, str] | None = None,
        timeout: float | None = None,
        proxy: str | None = None,
    ) -> dict[str, Any]:
        """Return parsed JSON as a dict; return ``{}`` on any failure."""
        _validate_url(url)
        try:
            response = self._execute(
                method,
                url,
                data=data,
                form=form,
                headers=headers,
                timeout=timeout,
                proxy=proxy,
            )
        except (requests.RequestException, HTTPClientError, OSError, ValueError, json.JSONDecodeError):
            return {}
        text = response.text or ""
        if not text.strip():
            return {}
        try:
            parsed = json.loads(text)
        except (json.JSONDecodeError, ValueError):
            return {}
        return parsed if isinstance(parsed, dict) else {"value": parsed}

    def request_text(
        self,
        url: str,
        method: str = "GET",
        *,
        headers: dict[str, str] | None = None,
        timeout: float | None = None,
        proxy: str | None = None,
    ) -> str:
        """Return response text; return ``""`` on any failure."""
        _validate_url(url)
        try:
            response = self._execute(method, url, headers=headers, timeout=timeout, proxy=proxy)
        except (requests.RequestException, HTTPClientError, OSError, ValueError):
            return ""
        return response.text or ""

    def request_status(
        self,
        url: str,
        method: str = "GET",
        *,
        headers: dict[str, str] | None = None,
        timeout: float | None = None,
        proxy: str | None = None,
    ) -> int:
        """Return the HTTP status code, or ``0`` on transport failure."""
        _validate_url(url)
        try:
            response = self._execute(
                method,
                url,
                raise_for_status=False,
                headers=headers,
                timeout=timeout,
                proxy=proxy,
            )
        except (requests.RequestException, HTTPClientError, OSError, ValueError):
            return 0
        return int(response.status_code)

    def request_headers(
        self,
        url: str,
        method: str = "GET",
        *,
        headers: dict[str, str] | None = None,
        timeout: float | None = None,
        proxy: str | None = None,
    ) -> dict[str, str]:
        """Return lowercase response headers; return ``{}`` on any failure."""
        _validate_url(url)
        try:
            response = self._execute(
                method,
                url,
                raise_for_status=False,
                headers=headers,
                timeout=timeout,
                proxy=proxy,
            )
        except (requests.RequestException, HTTPClientError, OSError, ValueError, json.JSONDecodeError):
            return {}
        return {str(k).lower(): str(v) for k, v in response.headers.items()}


def _client(
    timeout: float,
    user_agent: str,
    retries: int,
) -> HTTPClient:
    return HTTPClient(timeout=timeout, user_agent=user_agent, retries=retries)


def fetch_json(
    url: str,
    method: str = "GET",
    data: dict[str, Any] | str | None = None,
    timeout: float = 8.0,
    form: bool = False,
    proxy: str | None = None,
    user_agent: str = USER_AGENT,
    retries: int = 2,
    headers: dict[str, str] | None = None,
) -> dict[str, Any]:
    """Fetch JSON and return a dict, or ``{}`` on failure."""
    return _client(timeout, user_agent, retries).request_json(
        url, method=method, data=data, form=form, headers=headers, proxy=proxy
    )


def fetch_json_detailed(
    url: str,
    method: str = "GET",
    data: dict[str, Any] | str | None = None,
    timeout: float = 8.0,
    form: bool = False,
    proxy: str | None = None,
    user_agent: str = USER_AGENT,
    retries: int = 2,
    headers: dict[str, str] | None = None,
) -> Any:
    """Fetch JSON, surfacing HTTP/transport failures as ``_status``/``_error``.

    On success returns the parsed JSON value (``dict`` or ``list``); on failure
    returns a dict carrying ``_status`` and/or ``_error``.
    """
    client = _client(timeout, user_agent, retries)
    try:
        response = client._execute(
            method,
            url,
            raise_for_status=False,
            data=data,
            form=form,
            headers=headers,
            proxy=proxy,
        )
    except (requests.RequestException, HTTPClientError, OSError, ValueError) as exc:
        return {"_error": str(exc)}

    if response.status_code == 404:
        return {"_status": 404}
    if response.status_code == 401:
        return {"_status": 401, "_error": "unauthorized"}
    if response.status_code == 429:
        return {"_status": 429, "_error": "rate_limited"}
    if response.status_code >= 400:
        return {
            "_status": response.status_code,
            "_error": response.reason or f"HTTP {response.status_code}",
        }

    text = response.text or ""
    if not text.strip():
        return {}
    try:
        return json.loads(text)
    except (json.JSONDecodeError, ValueError):
        return {}


def fetch_text(
    url: str,
    timeout: float = 8.0,
    proxy: str | None = None,
    user_agent: str = USER_AGENT,
    headers: dict[str, str] | None = None,
) -> str:
    """Fetch a URL and return text, or ``""`` on failure."""
    return _client(timeout, user_agent, 2).request_text(
        url, headers=headers, proxy=proxy
    )


def fetch_headers(
    url: str,
    timeout: float = 8.0,
    proxy: str | None = None,
    user_agent: str = USER_AGENT,
    headers: dict[str, str] | None = None,
) -> dict[str, str]:
    """Fetch a URL and return lowercase headers, or ``{}`` on failure."""
    return _client(timeout, user_agent, 2).request_headers(
        url, headers=headers, proxy=proxy
    )


def fetch_headers_raw(
    url: str,
    timeout: float = 8.0,
    proxy: str | None = None,
    user_agent: str = USER_AGENT,
) -> str:
    """Return response headers as ``key: value`` lines."""
    headers = fetch_headers(url, timeout=timeout, proxy=proxy, user_agent=user_agent)
    return "\n".join(f"{k}: {v}" for k, v in headers.items())


def fetch_status(
    url: str,
    method: str = "GET",
    timeout: float = 8.0,
    proxy: str | None = None,
    user_agent: str = USER_AGENT,
    headers: dict[str, str] | None = None,
) -> int:
    """Return the HTTP status code, or ``0`` on transport failure."""
    return _client(timeout, user_agent, 2).request_status(
        url, method=method, headers=headers, proxy=proxy
    )


__all__ = [
    "HTTPClient",
    "HTTPClientError",
    "HTTPResult",
    "fetch_headers",
    "fetch_headers_raw",
    "fetch_json",
    "fetch_json_detailed",
    "fetch_status",
    "fetch_text",
]
