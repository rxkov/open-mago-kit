"""Username enumeration across platforms (Maigret/Sherlock-adjacent, native).

Uses local manifest by default (no remote fetch). Supports Sherlock/Maigret-style
manifest fields: errorType, errorMsg, regexCheck, headers, request_method, isNSFW.
"""
from __future__ import annotations

import contextlib

from core.contracts import ToolBase, ToolMeta, ToolResult
from recon.enum.username_hunt_core import hunt_username, load_manifest


class UsernameHunt(ToolBase):
    def meta(self) -> ToolMeta:
        return ToolMeta(
            name="username_hunt",
            description="Hunt username across platforms using local manifest (Maigret/Sherlock-adjacent, passive)",
            input_types=["username"],
            category="recon",
            mode="passive",
            credit_cost=10,
        )

    def execute(self, target: str, flags: list[str] | None = None)-> ToolResult:
        flags = ToolBase.normalize_flags(flags)
        timeout = 8
        workers = 10
        for f in flags:
            if f.startswith("--timeout="):
                with contextlib.suppress(Exception):
                    timeout = int(f.split("=", 1)[1])
            if f.startswith("--workers="):
                with contextlib.suppress(Exception):
                    workers = int(f.split("=", 1)[1])
        results = hunt_username(target, max_workers=workers, timeout=timeout)
        found = [r for r in results if r.get("status") == "claimed"]
        return ToolResult(
            score=min(len(found) * 10, 100),
            flags=["username_hunt"],
            data={
                "username": target.strip().lstrip("@"),
                "total_platforms": len(results),
                "found_count": len(found),
                "platforms_found": [r.get("site") for r in found],
                "results": results,
                "manifest_size": len(load_manifest()),
            },
            report={"findings": [{"platform": r.get("site"), "url": r.get("url"), "status": r.get("status")} for r in found]},
        )


if __name__ == "__main__":  # pragma: no cover
    UsernameHunt().main()
