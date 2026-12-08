"""Curated detection payload bank (PayloadsAllTheThings/foospidy-inspired, sanitized).

Provides categorized, non-destructive detection payloads for web security probes.
Not an exploit framework; intended for safe validation and scanner integration.
"""
from __future__ import annotations

from typing import Any

from core.contracts import ToolBase, ToolMeta, ToolResult

PAYLOADS: dict[str, list[dict[str, str]]] = {
    "xss_reflection": [
        {"name": "canary", "value": "mago_xss_7749", "note": "reflection canary"},
        {"name": "attr_break", "value": '"mago_xss_7749', "note": "attribute breakout canary"},
        {"name": "tag_break", "value": "<mago_xss_7749>", "note": "tag breakout canary"},
    ],
    "ssti": [
        {"name": "jinja_math", "value": "{{7*7}}", "note": "jinja2/twig canary"},
        {"name": "generic_math", "value": "${7*7}", "note": "EL/freemarker canary"},
        {"name": "erb_math", "value": "<%= 7*7 %>", "note": "ERB/EJS canary"},
    ],
    "sqli_error": [
        {"name": "single_quote", "value": "'", "note": "error trigger"},
        {"name": "double_quote", "value": '"', "note": "error trigger"},
        {"name": "or_true", "value": "' OR '1'='1", "note": "boolean canary (detection only)"},
    ],
    "nosqli": [
        {"name": "mongo_ne", "value": "[$ne]=1", "note": "operator injection canary"},
        {"name": "mongo_gt", "value": "[$gt]=", "note": "operator injection canary"},
    ],
    "cmdi": [
        {"name": "echo_semicolon", "value": ";echo MAGO_CMDI_7749", "note": "unix echo canary"},
        {"name": "echo_pipe", "value": "|echo MAGO_CMDI_7749", "note": "unix pipe canary"},
    ],
    "path_traversal": [
        {"name": "dotdot_etc_passwd", "value": "../../../../etc/passwd", "note": "unix traversal canary"},
        {"name": "dotdot_win_ini", "value": "..\\..\\..\\..\\windows\\win.ini", "note": "windows traversal canary"},
    ],
    "open_redirect": [
        {"name": "external_https", "value": "https://example.invalid/", "note": "redirect canary"},
        {"name": "double_slash", "value": "//example.invalid/", "note": "protocol-relative canary"},
    ],
    "ssrf": [
        {"name": "localhost_http", "value": "http://127.0.0.1/", "note": "loopback canary (detection only)"},
        {"name": "metadata_ip", "value": "http://169.254.169.254/", "note": "metadata endpoint canary (detection only)"},
    ],
    "xxe": [
        {"name": "doctype_entity", "value": "<!DOCTYPE x [<!ENTITY xxe \"MAGO_XXE\">]>", "note": "XML entity canary"},
    ],
    "crlf": [
        {"name": "crlf_header", "value": "%0d%0aX-Mago:7749", "note": "CRLF injection canary"},
    ],
    "lfi": [
        {"name": "etc_passwd", "value": "../../../../etc/passwd", "note": "unix LFI canary"},
        {"name": "win_ini", "value": "..\\..\\..\\..\\windows\\win.ini", "note": "windows LFI canary"},
    ],
    "jwt": [
        {"name": "alg_none", "value": "eyJhbGciOiJub25lIiwidHlwIjoiSldUIn0.eyJzdWIiOiJtYWdvIn0.", "note": "alg=none detection canary"},
    ],
    "header_injection": [
        {"name": "crlf_cookie", "value": "%0d%0aSet-Cookie:mago=7749", "note": "header injection canary"},
    ],
}


def get_payloads(category: str | None = None) -> dict[str, Any]:
    if category:
        cat = category.lower().strip()
        return {"category": cat, "payloads": PAYLOADS.get(cat, []), "count": len(PAYLOADS.get(cat, []))}
    total = sum(len(v) for v in PAYLOADS.values())
    return {"categories": sorted(PAYLOADS.keys()), "payloads": PAYLOADS, "count": total}


class PayloadBank(ToolBase):
    def meta(self) -> ToolMeta:
        return ToolMeta(
            name="payload_bank",
            description="List curated detection payloads by category (sanitized, PayloadsAllTheThings/foospidy-inspired)",
            input_types=["category", "keyword", "all"],
            category="web",
            mode="passive",
            credit_cost=1,
        )

    def execute(self, target: str, flags: list[str] | None = None)-> ToolResult:
        cat = None if target in ("all", "*", "") else target
        res = get_payloads(cat)
        return ToolResult(score=min(res.get("count", 0), 100), flags=["payload_bank"], data=res, report={"findings": res.get("payloads", []) if isinstance(res.get("payloads"), list) else []})


if __name__ == "__main__":  # pragma: no cover
    PayloadBank().main()
