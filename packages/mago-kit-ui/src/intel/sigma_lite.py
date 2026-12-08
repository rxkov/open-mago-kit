"""Minimal native Sigma-like rule matcher (SigmaHQ-inspired subset).

Supports a practical subset: title/id/level/logsource/detection.selection/condition.
Selection values support string contains, list-of-strings (any), and simple equality.
Condition supports "selection" and "selection and/or selection2" basic forms.
"""
from __future__ import annotations

from pathlib import Path
from typing import Any

import yaml

from core.contracts import ToolBase, ToolMeta, ToolResult


def _as_list(v: Any) -> list[Any]:
    if v is None:
        return []
    return v if isinstance(v, list) else [v]


def _match_value(field_val: Any, expected: Any) -> bool:
    # list means any-of
    if isinstance(expected, list):
        return any(_match_value(field_val, e) for e in expected)
    if isinstance(field_val, list):
        return any(_match_value(x, expected) for x in field_val)
    fs = "" if field_val is None else str(field_val)
    es = "" if expected is None else str(expected)
    # simple modifiers: |contains, |endswith, |startswith in key handled outside
    return es.lower() in fs.lower() or fs == es


def _match_selection(event: dict[str, Any], selection: dict[str, Any]) -> bool:
    for key, expected in selection.items():
        op = "contains"
        field = key
        if "|" in key:
            field, op = key.split("|", 1)
        val = event.get(field)
        if val is None:
            # try case-insensitive key lookup
            for k, v in event.items():
                if k.lower() == field.lower():
                    val = v
                    break
        if op == "contains":
            ok = _match_value(val, expected)
        elif op == "startswith":
            ok = any(str(val).lower().startswith(str(e).lower()) for e in _as_list(expected))
        elif op == "endswith":
            ok = any(str(val).lower().endswith(str(e).lower()) for e in _as_list(expected))
        elif op == "equals":
            ok = any(str(val) == str(e) for e in _as_list(expected))
        else:
            ok = _match_value(val, expected)
        if not ok:
            return False
    return True


def load_rule(path: str | Path) -> dict[str, Any]:
    data = yaml.safe_load(Path(path).read_text(encoding="utf-8")) or {}
    if not isinstance(data, dict):
        raise ValueError("Sigma rule must be a mapping")
    return data


def match_rule(rule: dict[str, Any], event: dict[str, Any]) -> bool:
    det = rule.get("detection", {}) or {}
    condition = str(det.get("condition", "selection")).strip()
    selections = {k: v for k, v in det.items() if k != "condition" and isinstance(v, dict)}
    if not selections:
        return False
    results = {name: _match_selection(event, sel) for name, sel in selections.items()}
    # minimal condition parser
    cond = condition.lower()
    if cond == "selection":
        return bool(results.get("selection"))
    if " or " in cond:
        parts = [p.strip() for p in cond.split(" or ")]
        return any(bool(results.get(p)) for p in parts)
    if " and " in cond:
        parts = [p.strip() for p in cond.split(" and ")]
        return all(bool(results.get(p)) for p in parts)
    return bool(results.get(cond, False))


def scan_events(rule: dict[str, Any], events: list[dict[str, Any]]) -> list[dict[str, Any]]:
    matches = []
    for i, ev in enumerate(events):
        if match_rule(rule, ev):
            matches.append({"index": i, "event": ev, "rule": rule.get("title") or rule.get("id")})
    return matches


class SigmaLite(ToolBase):
    def meta(self) -> ToolMeta:
        return ToolMeta(
            name="sigma_lite",
            description="Minimal native Sigma-like rule matcher over JSONL events",
            input_types=["path", "file"],
            category="intel",
            mode="passive",
            credit_cost=10,
        )

    def execute(self, target: str, flags: list[str] | None = None)-> ToolResult:
        flags = ToolBase.normalize_flags(flags)
        rule_path = next((f.split("=", 1)[1] for f in flags if f.startswith("--rule=")), None)
        if not rule_path:
            return ToolResult(score=0, flags=["sigma_lite"], data={"error": "missing --rule=PATH"}, report={"findings": []})
        rule = load_rule(rule_path)
        events = []
        for line in Path(target).read_text(encoding="utf-8", errors="ignore").splitlines():
            line = line.strip()
            if not line:
                continue
            try:
                obj = yaml.safe_load(line)
                if isinstance(obj, dict):
                    events.append(obj)
            except Exception:
                continue
        matches = scan_events(rule, events)
        return ToolResult(score=min(len(matches) * 20, 100), flags=["sigma_lite"], data={"rule": rule.get("title"), "matches": matches, "count": len(matches)}, report={"findings": matches[:200]})


if __name__ == "__main__":  # pragma: no cover
    SigmaLite().main()
