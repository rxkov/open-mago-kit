"""Leak scanner logic for local commits and current working tree."""

from __future__ import annotations

import os
from typing import Any

from core.process import ProcessError, run_process
from defense.secrets import ScanConfig, scan_git_history
from defense.secrets import scan_file as _scan_file
from defense.secrets import scan_text as _scan_text

SECRET_PATTERNS = {
    "stripe_live": (r"sk_live_[a-zA-Z0-9]{24,}", "Stripe Live Secret Key"),
    "stripe_test": (r"sk_test_[a-zA-Z0-9]{24,}", "Stripe Test Secret Key"),
    "aws_access": (r"AKIA[0-9A-Z]{16}", "AWS Access Key ID"),
    "aws_secret": (r"(?i)aws_secret_access_key[,=]\s*[a-zA-Z0-9/+=]{40}", "AWS Secret Access Key"),
    "github_token": (r"gh[pousr]_[A-Za-z0-9_]{36,}", "GitHub Token"),
    "anthropic_key": (r"sk-ant-[a-zA-Z0-9_-]{48,}", "Anthropic API Key"),
    "openai_key": (r"sk-[a-zA-Z0-9]{48,}", "OpenAI API Key"),
    "gcp_api": (r"AIza[0-9A-Za-z_-]{35}", "GCP API Key"),
    "telegram_bot": (r"[0-9]{8,10}:[a-zA-Z0-9_-]{35}", "Telegram Bot Token"),
    "slack_token": (r"xox[bpras]-[0-9]{10,13}-[a-zA-Z0-9-]{20,}", "Slack Token"),
    "discord_token": (r"[MN][A-Za-z0-9]{23,}\.[A-Za-z0-9-_]{6}\.[A-Za-z0-9-_]{27,}", "Discord Token"),
    "jwt_token": (r"eyJ[a-zA-Z0-9_-]+\.eyJ[a-zA-Z0-9_-]+\.[a-zA-Z0-9_-]+", "JWT Token"),
    "mongo_uri": (r"mongodb(\+srv)?://[^\s'\"]{10,}", "MongoDB URI"),
    "postgres_uri": (r"postgresql://[^\s'\"]{10,}", "PostgreSQL URI"),
    "mysql_uri": (r"mysql://[^\s'\"]{10,}", "MySQL URI"),
    "redis_uri": (r"redis://:[^\s'\"]{5,}@", "Redis URI"),
    "ssh_private": (r"-----BEGIN.*PRIVATE KEY-----", "SSH Private Key"),
    "jwt_secret": (r"(?i)(jwt_secret|jwt-secret|JWT_SECRET)\s*=\s*['\"]([^'\"]{8,})['\"]", "JWT Secret"),
    "sendgrid_api": (r"SG\.[a-zA-Z0-9_-]{22}\.[a-zA-Z0-9_-]{43}", "SendGrid API Key"),
    "mailgun_api": (r"key-[a-zA-Z0-9]{32}", "Mailgun API Key"),
    "twilio_api": (r"SK[a-f0-9]{32}", "Twilio API Key"),
}


def _compat(finding) -> dict[str, Any]:
    d = finding.as_dict()
    return {
        "pattern": d["rule"],
        "rule": d["rule"],
        "description": d["description"],
        "value": d["redacted"],
        "file": d.get("source"),
        "line": d.get("line"),
        "column": d.get("column"),
        "confidence": d.get("confidence"),
        "value_hash": d.get("value_hash"),
        **({"commit": d["commit"]} if d.get("commit") else {}),
    }


def scan_text(text: str, patterns=SECRET_PATTERNS) -> list[dict[str, Any]]:
    # patterns arg kept for compatibility; engine uses curated rules.
    _ = patterns
    return [_compat(f) for f in _scan_text(text, source="<memory>", config=ScanConfig())]


def scan_file(filepath: str) -> list[dict[str, Any]]:
    return [_compat(f) for f in _scan_file(filepath, config=ScanConfig())]


def get_staged_files() -> list[str]:
    try:
        result = run_process(
            ["git", "diff", "--cached", "--name-only", "--diff-filter=ACM"], timeout=30
        )
    except ProcessError:
        return []
    return result.stdout.strip().split("\n") if result.stdout.strip() else []


def get_uncommitted_files() -> list[str]:
    try:
        result = run_process(
            ["git", "diff", "--name-only", "--diff-filter=ACM"], timeout=30
        )
        staged = result.stdout.strip().split("\n") if result.stdout.strip() else []
        result = run_process(
            ["git", "ls-files", "--others", "--exclude-standard"], timeout=30
        )
        untracked = result.stdout.strip().split("\n") if result.stdout.strip() else []
    except ProcessError:
        return []
    return [f for f in staged + untracked if f and not f.startswith(".git/")]


def get_commit_diff(commit: str = "HEAD~10..HEAD") -> str:
    try:
        return run_process(["git", "diff", commit, "--", "."], timeout=30).stdout
    except ProcessError:
        return ""


def scan_commit_history(last_n: int = 50) -> list[dict[str, Any]]:
    try:
        findings = scan_git_history(os.getcwd(), max_commits=last_n, config=ScanConfig())
        return [_compat(f) for f in findings]
    except Exception:
        return []
