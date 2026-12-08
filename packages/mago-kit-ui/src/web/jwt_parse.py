"""Native JWT parser CLI tool (decode header/payload/claims; no signature verification)."""
from __future__ import annotations

from typing import Any

from core.contracts import ToolBase, ToolMeta, ToolResult
from web.auth.jwt import audit_jwt, parse_jwt


def parse_jwt_token(token: str) -> dict[str, Any]:
    parsed = parse_jwt(token.strip())
    audit = audit_jwt(token.strip())
    return {
        "header": parsed.header,
        "payload": parsed.payload,
        "signature_present": bool(parsed.signature),
        "signature": parsed.signature,
        "claims": {
            "iss": parsed.payload.get("iss"),
            "sub": parsed.payload.get("sub"),
            "aud": parsed.payload.get("aud"),
            "exp": parsed.payload.get("exp"),
            "nbf": parsed.payload.get("nbf"),
            "iat": parsed.payload.get("iat"),
            "jti": parsed.payload.get("jti"),
        },
        "algorithm": parsed.header.get("alg"),
        "type": parsed.header.get("typ"),
        "audit": audit,
    }


class JwtParse(ToolBase):
    def meta(self) -> ToolMeta:
        return ToolMeta(
            name="jwt_parse",
            description="Parse JWT header/payload/claims (native, no signature verification)",
            input_types=["token", "jwt"],
            category="web",
            mode="passive",
            credit_cost=1,
        )

    def execute(self, target: str, flags: list[str] | None = None) -> ToolResult:
        try:
            res = parse_jwt_token(target)
        except Exception as e:
            return ToolResult(score=0, flags=["jwt_parse"], data={"error": str(e)}, error=str(e))
        return ToolResult(score=100, flags=["jwt_parse"], data=res, report={"findings": [res["audit"]]})


if __name__ == "__main__":  # pragma: no cover
    JwtParse().main()
