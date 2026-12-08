"""Canonical result envelope and emitter for every kit CLI/tool.

Every tool MUST return/emit exactly one machine-readable line::

    RESULT_JSON: {"schema": "mago-kit.result/v1", "tool": ..., "target": ...,
                  "status": "ok"|"error", "score": int, "tier": str,
                  "flags": [...], "data": {...}, ...}

Human-readable text may be printed before that line (stdout) or to stderr;
the ``RESULT_JSON`` line is the contract consumed by the panels/JobManager.
"""

from __future__ import annotations

import json
import sys
from pathlib import Path
from typing import Any, TypedDict

from core.consts import TIER_THRESHOLDS

SCHEMA = "mago-kit.result/v1"


class ResultEnvelope(TypedDict, total=False):
    """Known keys of the canonical result envelope."""

    schema: str
    tool: str
    target: str
    status: str
    score: int
    tier: str
    flags: list[str]
    data: dict[str, Any]
    findings: list[Any]
    error: str


def resolve_tier(score: int) -> str:
    """Map a numeric score (clamped to 0-100) to its tier name."""
    clamped = max(0, min(100, int(score or 0)))
    return next((name for name, r in TIER_THRESHOLDS.items() if clamped in r), "PLUMBUM")


def envelope(
    tool: str,
    target: str,
    *,
    status: str = "ok",
    score: int = 0,
    tier: str | None = None,
    flags: list[str] | None = None,
    data: dict[str, Any] | None = None,
    findings: list[Any] | None = None,
    error: str | None = None,
    **extra: Any,
) -> dict[str, Any]:
    """Build the canonical result dict. Extra keys are merged verbatim."""
    payload: dict[str, Any] = {
        "schema": SCHEMA,
        "tool": tool,
        "target": target,
        "status": status,
        "score": int(score or 0),
        "tier": tier or resolve_tier(int(score or 0)),
        "flags": list(flags or []),
        "data": data or {},
    }
    if findings is not None:
        payload["findings"] = findings
    if error:
        payload["status"] = "error"
        payload["error"] = error
    payload.update(extra)
    return payload


def from_raw(obj: Any, *, tool: str = "unknown", target: str = "") -> dict[str, Any]:
    """Wrap an arbitrary legacy result dict into the canonical envelope."""
    if isinstance(obj, dict) and obj.get("schema") == SCHEMA:
        return obj
    d = obj if isinstance(obj, dict) else {"value": obj}
    return envelope(
        tool=str(d.get("tool") or tool),
        target=str(d.get("target") or d.get("domain") or d.get("ip") or d.get("host") or target),
        score=int(d.get("score", 0) or 0),
        tier=d.get("tier"),
        flags=list(d.get("flags", []) or []),
        data={
            k: v
            for k, v in d.items()
            if k not in ("schema", "tool", "target", "score", "tier", "flags")
        },
    )


def _write_json_file(path: str | Path, payload: dict[str, Any]) -> None:
    """Atomically write a payload to ``path`` (creates parent directories)."""
    p = Path(path)
    p.parent.mkdir(parents=True, exist_ok=True)
    tmp = p.with_suffix(p.suffix + ".tmp")
    tmp.write_text(json.dumps(payload, indent=2, ensure_ascii=False, default=str) + "\n")
    tmp.replace(p)


def emit_result(
    tool: str,
    target: str,
    data: dict[str, Any] | None = None,
    *,
    status: str = "ok",
    score: int = 0,
    tier: str | None = None,
    flags: list[str] | None = None,
    findings: list[Any] | None = None,
    error: str | None = None,
    to_file: str | Path | None = None,
    **extra: Any,
) -> dict[str, Any]:
    """Emit one canonical ``RESULT_JSON`` line (and optionally persist to file)."""
    payload = envelope(
        tool,
        target,
        status=status,
        score=score,
        tier=tier,
        flags=flags,
        data=data,
        findings=findings,
        error=error,
        **extra,
    )
    line = "RESULT_JSON: " + json.dumps(payload, ensure_ascii=False, default=str)
    print(line)
    sys.stdout.flush()
    if to_file:
        _write_json_file(to_file, payload)
    return payload


__all__ = ["SCHEMA", "ResultEnvelope", "emit_result", "envelope", "from_raw", "resolve_tier"]
