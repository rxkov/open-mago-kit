"""Minimal native YARA-like string matcher (YARA-inspired subset).

Supports a small subset: rule name, strings ($a = "text" ascii/nocase, $b = { hex }),
condition: any of them / all of them / $a and $b / $a or $b. No external libyara.
"""
from __future__ import annotations

import re
from pathlib import Path
from typing import Any

from core.contracts import ToolBase, ToolMeta, ToolResult

_RULE_RE = re.compile(r"rule\s+(?P<name>\w+)\s*\{(?P<body>.*?)\}", re.S)
_STR_RE = re.compile(r"\$(?P<id>\w+)\s*=\s*(?P<val>\".*?\"|\{[0-9A-Fa-f\s]+\})\s*(?P<mods>[^\n]*)")
_COND_RE = re.compile(r"condition:\s*(?P<cond>.+)", re.S)


def _parse_strings(body: str) -> dict[str, tuple[bytes, bool]]:
    out = {}
    for m in _STR_RE.finditer(body):
        sid = m.group("id")
        val = m.group("val")
        mods = m.group("mods").lower()
        nocase = "nocase" in mods
        if val.startswith('"'):
            b = bytes(val[1:-1], "utf-8").decode("unicode_escape").encode("utf-8")
        else:
            hexs = re.sub(r"\s+", "", val.strip("{}"))
            b = bytes.fromhex(hexs)
        out[sid] = (b, nocase)
    return out


def parse_rules(text: str) -> list[dict[str, Any]]:
    rules = []
    for m in _RULE_RE.finditer(text):
        name = m.group("name")
        body = m.group("body")
        strings = _parse_strings(body)
        cm = _COND_RE.search(body)
        cond = cm.group("cond").strip().rstrip("}") if cm else "any of them"
        cond = cond.splitlines()[0].strip()
        rules.append({"name": name, "strings": strings, "condition": cond})
    return rules


def _contains(data: bytes, pat: bytes, nocase: bool) -> bool:
    if nocase:
        return pat.lower() in data.lower()
    return pat in data


def match_rule(rule: dict[str, Any], data: bytes) -> bool:
    strings = rule.get("strings", {})
    hits = {sid: _contains(data, pat, nocase) for sid, (pat, nocase) in strings.items()}
    cond = str(rule.get("condition", "any of them")).strip()
    if cond == "any of them":
        return any(hits.values()) if hits else False
    if cond == "all of them":
        return all(hits.values()) if hits else False
    # simple $a and $b / $a or $b
    tokens = re.split(r"\s+(and|or)\s+", cond)
    if not tokens:
        return False
    # evaluate left-to-right same-op simple form
    vals = []
    ops = []
    for t in tokens:
        t = t.strip()
        if t in ("and", "or"):
            ops.append(t)
        elif t.startswith("$"):
            vals.append(bool(hits.get(t[1:], False)))
    if not vals:
        return False
    res = vals[0]
    for op, v in zip(ops, vals[1:], strict=False):
        res = (res and v) if op == "and" else (res or v)
    return res


def scan_bytes(rules: list[dict[str, Any]], data: bytes) -> list[dict[str, Any]]:
    matches = []
    for r in rules:
        if match_rule(r, data):
            matches.append({"rule": r["name"], "condition": r["condition"], "strings": list(r["strings"].keys())})
    return matches


class YaraLite(ToolBase):
    def meta(self) -> ToolMeta:
        return ToolMeta(
            name="yara_lite",
            description="Minimal native YARA-like string matcher (subset, no libyara)",
            input_types=["file", "path"],
            category="intel",
            mode="passive",
            credit_cost=10,
        )

    def execute(self, target: str, flags: list[str] | None = None)-> ToolResult:
        flags = ToolBase.normalize_flags(flags)
        rule_path = next((f.split("=", 1)[1] for f in flags if f.startswith("--rule=")), None)
        if not rule_path:
            return ToolResult(score=0, flags=["yara_lite"], data={"error": "missing --rule=PATH"}, report={"findings": []})
        rules = parse_rules(Path(rule_path).read_text(encoding="utf-8", errors="ignore"))
        data = Path(target).read_bytes()
        matches = scan_bytes(rules, data)
        return ToolResult(score=min(len(matches) * 25, 100), flags=["yara_lite"], data={"matches": matches, "count": len(matches)}, report={"findings": matches})


if __name__ == "__main__":  # pragma: no cover
    YaraLite().main()
