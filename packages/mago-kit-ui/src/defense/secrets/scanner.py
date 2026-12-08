"""
Module: packages/mago-kit-ui/src/defense/secrets/scanner.py

Repository documentation for the Open MAGO Kit codebase.
"""

from __future__ import annotations

import re
from pathlib import Path

from core.process import ProcessError, run_process

from .entropy import iter_entropy_candidates, looks_like_secret_token
from .models import ScanConfig, SecretFinding, make_finding
from .rules import PLACEHOLDER_VALUES, RULES


def _line_col(text: str, offset: int) -> tuple[int, int]:
    line = text.count("\n", 0, offset) + 1
    col = offset - (text.rfind("\n", 0, offset) + 1) + 1
    return line, col


_KNOWN_PREFIXES = ("AKIA", "ghp_", "gho_", "ghu_", "ghs_", "ghr_", "sk_live_", "xoxb-", "xoxp-", "xoxa-", "xoxr-", "xoxs-")


def _is_placeholder(value: str) -> bool:
    v = value.strip().strip("'\"")
    low = v.lower()
    if any(v.startswith(p) for p in _KNOWN_PREFIXES):
        return False
    return low in PLACEHOLDER_VALUES or low.startswith("${") or low.startswith("<") or "example" in low or "changeme" in low


def _allowed(value: str, source: str, config: ScanConfig) -> bool:
    src = source.replace("\\", "/")
    for p in config.allowlist_paths:
        if p and p.replace("\\", "/") in src:
            return True
    return any(re.search(pat, value) for pat in config.allowlist_patterns)


def scan_text(text: str, source: str = "<memory>", config: ScanConfig | None = None) -> list[SecretFinding]:
    cfg = config or ScanConfig()
    findings: list[SecretFinding] = []
    seen: set[tuple[str, int, str]] = set()

    for rule in RULES:
        for m in rule.pattern.finditer(text):
            secret = m.group(1) if m.groups() else m.group(0)
            if _allowed(secret, source, cfg):
                continue
            if rule.confidence < 0.9 and _is_placeholder(secret):
                continue
            if rule.confidence >= 0.9 and secret.strip().strip("'\"").lower() in PLACEHOLDER_VALUES:
                continue
            line, col = _line_col(text, m.start())
            key = (rule.name, line, secret)
            if key in seen:
                continue
            seen.add(key)
            findings.append(make_finding(rule=rule.name, description=rule.description, source=source, line=line, column=col, secret=secret, confidence=rule.confidence))

    if cfg.enable_entropy:
        for token, offset in iter_entropy_candidates(text):
            if _is_placeholder(token) or _allowed(token, source, cfg):
                continue
            if not looks_like_secret_token(token, cfg.entropy_threshold, cfg.min_entropy_length):
                continue
            line, col = _line_col(text, offset)
            key = ("high_entropy_string", line, token)
            if key in seen:
                continue
            seen.add(key)
            findings.append(make_finding(rule="high_entropy_string", description="High entropy string", source=source, line=line, column=col, secret=token, confidence=0.6, kind="heuristic"))

    return findings


def scan_file(path: str | Path, config: ScanConfig | None = None) -> list[SecretFinding]:
    cfg = config or ScanConfig()
    p = Path(path)
    try:
        if p.stat().st_size > cfg.max_file_bytes:
            return []
        text = p.read_text(encoding="utf-8", errors="ignore")
    except Exception:
        return []
    if _allowed("", str(p), cfg):
        return []
    return scan_text(text, source=str(p), config=cfg)


def scan_paths(paths: list[str | Path], config: ScanConfig | None = None) -> list[SecretFinding]:
    findings: list[SecretFinding] = []
    for path in paths:
        findings.extend(scan_file(path, config=config))
    return findings


def scan_git_history(repo_path: str | Path, max_commits: int = 50, config: ScanConfig | None = None) -> list[SecretFinding]:
    cfg = config or ScanConfig()
    repo = Path(repo_path)
    try:
        log = run_process(
            ["git", "log", f"-{max_commits}", "--format=%H"],
            cwd=repo,
            timeout=30,
            check=True,
        )
    except ProcessError:
        return []
    findings: list[SecretFinding] = []
    for commit in [line.strip() for line in log.stdout.splitlines() if line.strip()]:
        try:
            show = run_process(
                ["git", "show", "--unified=0", "--no-color", commit],
                cwd=repo,
                timeout=30,
                check=True,
            )
        except ProcessError:
            continue
        for f in scan_text(show.stdout, source=f"git:{commit}", config=cfg):
            f.commit = commit
            findings.append(f)
    # dedupe by commit/rule/hash
    uniq: list[SecretFinding] = []
    seen = set()
    for f in findings:
        k = (f.commit, f.rule, f.value_hash, f.line)
        if k in seen:
            continue
        seen.add(k)
        uniq.append(f)
    return uniq
