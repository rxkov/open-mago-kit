"""OPSEC utilities — Tor verification, evidence chains, pipeline helpers."""

from __future__ import annotations

import hashlib
import json
import os
from datetime import UTC, datetime
from pathlib import Path
from typing import Any

from core.consts import (
    PIPELINE_INPUT_ENV,
    SCROLLS_ROOT,
)


def utc_now_iso() -> str:
    return datetime.now(UTC).strftime("%Y-%m-%dT%H:%M:%SZ")


def scan_id(subject: str, prefix: str = "TM") -> str:
    year = datetime.now(UTC).year
    h = hashlib.sha256(subject.encode()).hexdigest()[:4].upper()
    return f"{prefix}-{year}-{h}"


def scrolls_path(eng_id: str) -> Path:
    p = SCROLLS_ROOT / eng_id
    p.mkdir(parents=True, exist_ok=True)
    return p


def sha256_text(s: str) -> str:
    return hashlib.sha256(s.encode()).hexdigest()


def emit(obj: Any, out_path: Path | None = None) -> None:
    """Emit pretty JSON for humans plus the canonical RESULT_JSON contract line."""
    from core.output import from_raw

    text = json.dumps(obj, indent=2, ensure_ascii=False, default=str)
    print(text)
    payload = from_raw(obj)
    print("RESULT_JSON: " + json.dumps(payload, ensure_ascii=False, default=str))
    if out_path:
        out_path.parent.mkdir(parents=True, exist_ok=True)
        tmp = out_path.with_suffix(out_path.suffix + ".tmp")
        tmp.write_text(json.dumps(payload, indent=2, ensure_ascii=False, default=str) + "\n")
        tmp.replace(out_path)


def append_chain_of_evidence(eng_id: str, entry: dict[str, Any]) -> None:
    p = scrolls_path(eng_id) / "chain_of_evidence.jsonl"
    with p.open("a") as f:
        f.write(json.dumps({"ts": utc_now_iso(), **entry}) + "\n")


def read_pipeline_input() -> dict[str, Any]:
    """Read PIPELINE_LAST_OUTPUT and extract domains, IPs, URLs."""
    import re

    path = os.environ.get(PIPELINE_INPUT_ENV, "")
    if not path:
        return {}
    try:
        text = Path(path).read_text(errors="replace")
    except OSError:
        return {}

    _domain_re = re.compile(r"\b(?:[a-z0-9](?:[a-z0-9\-]{0,61}[a-z0-9])?\.)+[a-z]{2,}\b", re.I)
    _ip_re = re.compile(r"\b(?:(?:25[0-5]|2[0-4]\d|[01]?\d\d?)\.){3}(?:25[0-5]|2[0-4]\d|[01]?\d\d?)\b")
    _url_re = re.compile(r"https?://[^\s\"'<>]+")

    domains: set[str] = set()
    ips: set[str] = set()
    urls: set[str] = set()
    raw_lines = [line for line in text.splitlines() if line.strip()]

    for line in raw_lines:
        try:
            obj = json.loads(line)
            for key in ("domain", "host", "hostname", "target", "fqdn"):
                if isinstance(obj.get(key), str):
                    domains.add(obj[key].strip().lower())
            for key in ("ip", "ip_str", "ip_address"):
                if isinstance(obj.get(key), str):
                    ips.add(obj[key].strip())
            for key in ("url", "link", "href"):
                if isinstance(obj.get(key), str):
                    urls.add(obj[key].strip())
        except (json.JSONDecodeError, TypeError):
            pass
        for m in _url_re.findall(line):
            urls.add(m)
        for m in _ip_re.findall(line):
            ips.add(m)
        for m in _domain_re.findall(line):
            domains.add(m.lower())

    domains -= ips

    return {
        "domains": sorted(domains),
        "ips": sorted(ips),
        "urls": sorted(urls),
        "raw_lines": raw_lines,
    }


def pipeline_targets(prefer: str = "domains") -> list[str]:
    """Return flat list of pipeline targets (domains or IPs), or [] if none."""
    data = read_pipeline_input()
    if not data:
        return []
    primary: list[str] = data.get(prefer, [])
    if primary:
        return primary
    other = "ips" if prefer == "domains" else "domains"
    result: list[str] = data.get(other, [])
    return result
