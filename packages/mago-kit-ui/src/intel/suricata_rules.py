"""Suricata rule parser (Suricata-inspired subset, native).

Parses basic rule metadata for ingestion/normalization: action, proto, msg, sid, rev,
classtype, content patterns, app-layer-event. Not a detection engine.
"""
from __future__ import annotations

import re
from pathlib import Path
from typing import Any

from core.contracts import ToolBase, ToolMeta, ToolResult

_RULE_RE = re.compile(r"^(?P<action>alert|pass|drop|reject)\s+(?P<proto>\S+)\s+(?P<src>\S+)\s+(?P<sport>\S+)\s+(?P<dir>->|<>)\s+(?P<dst>\S+)\s+(?P<dport>\S+)\s*\((?P<opts>.*)\)\s*$")
_OPT_RE = re.compile(r"(?P<k>[a-zA-Z0-9_.-]+)\s*:\s*(?P<v>\"(?:\\.|[^\"])*\"|[^;]*)|(?P<flag>[a-zA-Z0-9_.-]+)\s*(?=;|$)")


def parse_rule(line: str) -> dict[str, Any] | None:
    line = line.strip()
    if not line or line.startswith("#"):
        return None
    m = _RULE_RE.match(line)
    if not m:
        return None
    d = m.groupdict()
    opts_raw = d.pop("opts")
    opts: dict[str, list[str]] = {}
    flags: list[str] = []
    for om in _OPT_RE.finditer(opts_raw):
        if om.group("flag"):
            flags.append(om.group("flag"))
            continue
        k = om.group("k")
        v = om.group("v").strip()
        if v.startswith('"') and v.endswith('"'):
            v = v[1:-1]
        opts.setdefault(k, []).append(v)
    def one(k, default=None):
        vals = opts.get(k)
        return vals[-1] if vals else default
    contents = opts.get("content", [])
    return {
        "action": d["action"],
        "proto": d["proto"],
        "src": d["src"],
        "sport": d["sport"],
        "dir": d["dir"],
        "dst": d["dst"],
        "dport": d["dport"],
        "msg": one("msg"),
        "sid": int(one("sid", "0")) if str(one("sid", "0")).isdigit() else one("sid"),
        "rev": int(one("rev", "0")) if str(one("rev", "0")).isdigit() else one("rev"),
        "classtype": one("classtype"),
        "app_layer_event": one("app-layer-event"),
        "contents": contents,
        "flags": flags,
        "options": {k: v if len(v) > 1 else v[0] for k, v in opts.items()},
    }


def parse_rules_text(text: str) -> dict[str, Any]:
    rules = []
    errors = []
    for i, line in enumerate(text.splitlines(), 1):
        line = line.strip()
        if not line or line.startswith("#"):
            continue
        r = parse_rule(line)
        if r:
            r["line"] = i
            rules.append(r)
        else:
            errors.append({"line": i, "raw": line[:200]})
    return {"rules": rules, "count": len(rules), "errors": errors}


class SuricataRules(ToolBase):
    def meta(self) -> ToolMeta:
        return ToolMeta(
            name="suricata_rules",
            description="Parse Suricata rules into structured metadata (subset, native)",
            input_types=["file", "path", "text"],
            category="intel",
            mode="passive",
            credit_cost=5,
        )

    def execute(self, target: str, flags: list[str] | None = None)-> ToolResult:
        p = Path(target)
        text = p.read_text(encoding="utf-8", errors="ignore") if p.exists() and p.is_file() else target
        res = parse_rules_text(text)
        return ToolResult(score=min(res["count"], 100), flags=["suricata_rules"], data=res, report={"findings": [{"sid": r.get("sid"), "msg": r.get("msg")} for r in res["rules"][:200]]})


if __name__ == "__main__":  # pragma: no cover
    SuricataRules().main()
