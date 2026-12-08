"""Target normalization utilities for pipelines (native)."""
from __future__ import annotations

import ipaddress
import re
from urllib.parse import urlparse

from core.contracts import ToolBase, ToolMeta, ToolResult

DOMAIN_RE = re.compile(r"^(?:[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?\.)+[A-Za-z]{2,63}\.?$")


def normalize_target(raw: str) -> dict[str, object]:
    t = raw.strip()
    out: dict[str, object] = {"input": raw, "normalized": t, "type": "unknown", "valid": False}
    if not t:
        return out
    # URL
    if "://" in t:
        p = urlparse(t)
        host = (p.hostname or "").lower()
        scheme = (p.scheme or "").lower()
        path = p.path or "/"
        norm = f"{scheme}://{host}"
        if p.port:
            norm += f":{p.port}"
        norm += path
        if p.query:
            norm += f"?{p.query}"
        out.update({"normalized": norm, "type": "url", "host": host, "scheme": scheme, "port": p.port, "valid": bool(host)})
        return out
    # IP
    try:
        ip = ipaddress.ip_address(t)
        out.update({"normalized": str(ip), "type": "ip", "version": ip.version, "valid": True})
        return out
    except Exception:
        pass
    # CIDR
    if "/" in t:
        try:
            net = ipaddress.ip_network(t, strict=False)
            out.update({"normalized": str(net), "type": "cidr", "version": net.version, "valid": True})
            return out
        except Exception:
            pass
    # Domain
    d = t.lower().rstrip(".")
    if DOMAIN_RE.match(d):
        out.update({"normalized": d, "type": "domain", "host": d, "valid": True})
        return out
    return out


class TargetNormalize(ToolBase):
    def meta(self) -> ToolMeta:
        return ToolMeta(name="target_normalize", description="Normalize targets (URL/domain/IP/CIDR) for pipelines", input_types=["text", "url", "domain", "ip", "cidr"], category="utility", mode="passive", credit_cost=1)

    def execute(self, target: str, flags: list[str] | None = None)-> ToolResult:
        res = normalize_target(target)
        return ToolResult(score=100 if res["valid"] else 0, flags=["target_normalize"], data=res, report={"findings": [res]})


if __name__ == "__main__":  # pragma: no cover
    TargetNormalize().main()
