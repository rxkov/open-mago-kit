"""DNS resolver validation (DNSValidator-inspired, native).

Checks resolvers for NXDOMAIN hijacking and basic correctness. Uses dnspython if available.
"""
from __future__ import annotations

import random
import string
from typing import Any

from core.contracts import ToolBase, ToolMeta, ToolResult


def _random_nxdomain() -> str:
    label = ''.join(random.choice(string.ascii_lowercase) for _ in range(20))
    return f"{label}.invalid"


def validate_resolver(resolver_ip: str, timeout: float = 3.0) -> dict[str, Any]:
    try:
        import dns.resolver  # type: ignore
    except Exception as e:
        return {"resolver": resolver_ip, "ok": False, "error": f"dnspython required: {e}"}

    r = dns.resolver.Resolver(configure=False)
    r.nameservers = [resolver_ip]
    r.timeout = timeout
    r.lifetime = timeout
    out: dict[str, Any] = {"resolver": resolver_ip, "ok": True, "checks": []}

    # NXDOMAIN hijack check
    nx = _random_nxdomain()
    try:
        ans = r.resolve(nx, "A")
        ips = [str(a) for a in ans]
        out["ok"] = False
        out["checks"].append({"check": "nxdomain_hijack", "ok": False, "detail": f"resolved nonexistent domain to {ips}"})
    except Exception as e:
        name = e.__class__.__name__.lower()
        if "nxdomain" in name or "noanswer" in name:
            out["checks"].append({"check": "nxdomain_hijack", "ok": True, "detail": "NXDOMAIN/NoAnswer as expected"})
        else:
            out["checks"].append({"check": "nxdomain_hijack", "ok": True, "detail": f"no hijack signal ({name})"})

    # Known domain check
    try:
        ans = r.resolve("example.com", "A")
        ips = [str(a) for a in ans]
        ok = len(ips) > 0
        out["checks"].append({"check": "known_domain", "ok": ok, "detail": f"example.com -> {ips[:3]}"})
        if not ok:
            out["ok"] = False
    except Exception as e:
        out["ok"] = False
        out["checks"].append({"check": "known_domain", "ok": False, "detail": e.__class__.__name__})

    return out


def validate_resolvers(resolvers: list[str], timeout: float = 3.0) -> dict[str, Any]:
    results = [validate_resolver(ip.strip(), timeout=timeout) for ip in resolvers if ip.strip()]
    good = [r["resolver"] for r in results if r.get("ok")]
    bad = [r["resolver"] for r in results if not r.get("ok")]
    return {"results": results, "valid": good, "invalid": bad, "count": len(results), "valid_count": len(good)}


class DNSValidator(ToolBase):
    def meta(self) -> ToolMeta:
        return ToolMeta(
            name="dns_validator",
            description="Validate DNS resolvers for NXDOMAIN hijacking and basic correctness",
            input_types=["ip", "file", "list"],
            category="recon",
            mode="active",
            credit_cost=10,
        )

    def execute(self, target: str, flags: list[str] | None = None)-> ToolResult:
        from pathlib import Path
        resolvers = [target]
        p = Path(target)
        if p.exists() and p.is_file():
            resolvers = [ln.strip() for ln in p.read_text().splitlines() if ln.strip() and not ln.startswith("#")]
        else:
            resolvers = [x.strip() for x in target.split(",") if x.strip()]
        res = validate_resolvers(resolvers)
        return ToolResult(score=min(res["valid_count"] * 20, 100), flags=["dns_validator"], data=res, report={"findings": res["results"]})


if __name__ == "__main__":  # pragma: no cover
    DNSValidator().main()
