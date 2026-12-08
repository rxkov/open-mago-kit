"""GraphQL security audit (graphql-cop-inspired, native/safe).

Performs read-only checks: introspection, GET query support, error verbosity,
batch query acceptance, alias handling. No mutation/exploitation payloads.
"""
from __future__ import annotations

from typing import Any

from core.contracts import ToolBase, ToolMeta, ToolResult
from core.http.client import HTTPClient

INTROSPECTION_QUERY = {"query": "query IntrospectionQuery{__schema{queryType{name}}}"}
TYPENAME_QUERY = {"query": "query{__typename}"}
BATCH_QUERY = [{"query": "query{__typename}"}, {"query": "query{__typename}"}]
ALIAS_QUERY = {"query": "query{a:__typename b:__typename c:__typename}"}


def _default_post(url: str, payload: Any, timeout: int = 10):
    return HTTPClient(timeout=timeout, user_agent="mago-kit/0.1").request_raw(
        "POST", url, data=payload, headers={"Accept": "application/json"}
    )


def _default_get(url: str, params: dict[str, str], timeout: int = 10):
    from urllib.parse import urlencode
    qs = urlencode(params)
    full = f"{url}?{qs}" if qs else url
    return HTTPClient(timeout=timeout, user_agent="mago-kit/0.1").request_raw(
        "GET", full, headers={"Accept": "application/json"}
    )


def audit_graphql(url: str, timeout: int = 10, post=None, get=None) -> dict[str, Any]:
    post_fn = post or _default_post
    get_fn = get or _default_get
    findings: list[dict[str, Any]] = []
    details: dict[str, Any] = {"target": url}

    def add(severity: str, title: str, detail: str, evidence: Any = None):
        findings.append({"severity": severity, "title": title, "detail": detail, "evidence": evidence})

    # Basic reachability / GraphQL behavior
    try:
        r = post_fn(url, TYPENAME_QUERY, timeout=timeout)
        details["post_status"] = r.status_code
        body = r.text or ""
        details["post_snippet"] = body[:300]
        if r.status_code != 200 or "__typename" not in body:
            add("info", "GraphQL endpoint not confirmed", "Basic __typename query did not return expected data.")
    except Exception as e:
        return {"target": url, "error": str(e), "findings": findings, "count": 0}

    # Introspection
    try:
        r = post_fn(url, INTROSPECTION_QUERY, timeout=timeout)
        body = r.text or ""
        if r.status_code == 200 and "__schema" in body:
            add("medium", "Introspection enabled", "GraphQL introspection query returned schema data.", {"status": r.status_code})
            details["introspection"] = True
        else:
            details["introspection"] = False
    except Exception:
        details["introspection"] = False

    # GET-based query
    try:
        r = get_fn(url, {"query": "{__typename}"}, timeout=timeout)
        if r.status_code == 200 and "__typename" in (r.text or ""):
            add("low", "GET query enabled", "Endpoint accepts GraphQL queries via GET parameters.", {"status": r.status_code})
            details["get_enabled"] = True
        else:
            details["get_enabled"] = False
    except Exception:
        details["get_enabled"] = False

    # Batch query
    try:
        r = post_fn(url, BATCH_QUERY, timeout=timeout)
        body = r.text or ""
        if r.status_code == 200 and body.lstrip().startswith("[") and "__typename" in body:
            add("low", "Batch queries accepted", "Endpoint accepts array/batch GraphQL queries; review limits.", {"status": r.status_code})
            details["batch_enabled"] = True
        else:
            details["batch_enabled"] = False
    except Exception:
        details["batch_enabled"] = False

    # Alias handling
    try:
        r = post_fn(url, ALIAS_QUERY, timeout=timeout)
        body = r.text or ""
        if r.status_code == 200 and '"a"' in body and '"b"' in body:
            add("info", "Aliases accepted", "Endpoint resolves aliased fields; excessive aliasing may enable resource abuse if unbounded.", {"status": r.status_code})
            details["aliases_enabled"] = True
        else:
            details["aliases_enabled"] = False
    except Exception:
        details["aliases_enabled"] = False

    # Field suggestions (graphql-cop inspired, safe)
    try:
        r = post_fn(url, {"query": "query{__typenamex}"}, timeout=timeout)
        body = r.text or ""
        if "did you mean" in body.lower() or "suggestions" in body.lower():
            add("low", "Field suggestions enabled", "GraphQL server suggests field names; may aid schema discovery.", {"status": r.status_code})
            details["field_suggestions"] = True
        else:
            details["field_suggestions"] = False
    except Exception:
        details["field_suggestions"] = False

    # Error verbosity
    try:
        r = post_fn(url, {"query": "query{__invalid_field_for_audit}"}, timeout=timeout)
        body = r.text or ""
        if "errors" in body and ("stack" in body.lower() or "exception" in body.lower() or "trace" in body.lower()):
            add("low", "Verbose GraphQL errors", "Error response may leak internal details.", {"status": r.status_code})
            details["verbose_errors"] = True
        else:
            details["verbose_errors"] = False
    except Exception:
        details["verbose_errors"] = False

    sev_rank = {"critical": 0, "high": 1, "medium": 2, "low": 3, "info": 4}
    findings.sort(key=lambda x: sev_rank.get(x["severity"], 9))
    return {"target": url, "findings": findings, "count": len(findings), "details": details}


class GraphQLAudit(ToolBase):
    def meta(self) -> ToolMeta:
        return ToolMeta(
            name="graphql_audit",
            description="Safe GraphQL security audit checks (introspection, batching, GET, verbosity)",
            input_types=["url"],
            category="web",
            mode="active",
            credit_cost=15,
        )

    def execute(self, target: str, flags: list[str] | None = None) -> ToolResult:
        flags = ToolBase.normalize_flags(flags)
        if not target.startswith(("http://", "https://")):
            target = "https://" + target
        res = audit_graphql(target)
        score = min(res["count"] * 15, 100)
        return ToolResult(score=score, flags=["graphql_audit"], data=res, report={"findings": res["findings"]})


if __name__ == "__main__":  # pragma: no cover
    GraphQLAudit().main()
