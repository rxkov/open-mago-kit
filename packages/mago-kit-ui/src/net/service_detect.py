"""Service/version detection from TCP banner + port heuristics (native)."""
from __future__ import annotations

import re
from typing import Any

from core.contracts import ToolBase, ToolMeta, ToolResult
from net.banner_grab import grab_banner
from net.service_names import COMMON_SERVICES

_SIGNATURES: list[tuple[str, re.Pattern[str]]] = [
    ("openssh", re.compile(r"SSH-[\d.]+-OpenSSH[_-]([^\s\r\n]+)", re.I)),
    ("ssh", re.compile(r"SSH-[\d.]+-([^\s\r\n]+)", re.I)),
    ("nginx", re.compile(r"nginx/?([0-9.]+)?", re.I)),
    ("apache", re.compile(r"Apache/?([0-9.]+)?", re.I)),
    ("postfix", re.compile(r"Postfix", re.I)),
    ("exim", re.compile(r"Exim\s*([0-9.]+)?", re.I)),
    ("mysql", re.compile(r"([0-9]+\.[0-9]+\.[0-9]+)[^\n]*mysql|mysql", re.I)),
    ("redis", re.compile(r"redis|REDIS", re.I)),
    ("ftp", re.compile(r"220[- ](?:.*?)(vsftpd|ProFTPD|FileZilla|Pure-FTPd)", re.I)),
    ("smtp", re.compile(r"^220[ -].*SMTP", re.I | re.M)),
]


def detect_service(host: str, port: int, banner: str | None = None, timeout: float = 2.0) -> dict[str, Any]:
    grabbed = None
    if banner is None:
        grabbed = grab_banner(host, port, timeout=timeout)
        banner = grabbed.get("banner", "")
        open_ = bool(grabbed.get("open"))
    else:
        open_ = True

    product = None
    version = None
    for name, pattern in _SIGNATURES:
        match = pattern.search(banner or "")
        if match:
            product = name
            groups = [g for g in match.groups() if g]
            version = groups[0] if groups else None
            break

    service = COMMON_SERVICES.get(int(port))
    confidence = "high" if product else ("medium" if service else "low")
    result = {
        "host": host,
        "port": int(port),
        "open": open_,
        "service": service,
        "product": product,
        "version": version,
        "banner": (banner or "")[:300],
        "confidence": confidence,
    }
    if grabbed is not None:
        result["grabbed"] = True
    return result


class ServiceDetect(ToolBase):
    def meta(self) -> ToolMeta:
        return ToolMeta(
            name="service_detect",
            description="Detect service/product/version from port and banner heuristics",
            input_types=["host"],
            category="network",
            mode="active",
            credit_cost=8,
        )

    def execute(self, target: str, flags: list[str] | None = None) -> ToolResult:
        flags = ToolBase.normalize_flags(flags)
        port = int(next((f.split("=", 1)[1] for f in flags if f.startswith("--port=")), "80"))
        res = detect_service(target, port)
        score = 100 if res["open"] else 0
        return ToolResult(score=score, flags=["service_detect"], data=res, report={"findings": [res]})


if __name__ == "__main__":  # pragma: no cover
    ServiceDetect().main()
