"""
Module: packages/mago-kit-ui/tests/unit/test_secret_scanner.py

Repository documentation for the Open MAGO Kit codebase.
"""

from __future__ import annotations

import json
import subprocess
from pathlib import Path

from defense.secrets import ScanConfig, scan_file, scan_git_history, scan_text


def test_scan_text_detects_common_secret_rules_redacted():
    text = """
    AWS_ACCESS_KEY_ID=AKIAIOSFODNN7EXAMPLE
    AWS_SECRET_ACCESS_KEY=wJalrXUtnFEMI/K7MDENG/bPxRfiCYEXAMPLEKEY
    GITHUB_TOKEN=ghp_abcdefghijklmnopqrstuvwxyz0123456789
    """
    findings = scan_text(text, source="inline")
    rules = {f.rule for f in findings}
    assert "aws_access_key_id" in rules
    assert "aws_secret_access_key" in rules or "generic_secret_assignment" in rules
    assert "github_token" in rules
    assert all("AKIAIOSFODNN7EXAMPLE" not in f.redacted for f in findings)
    assert all(f.value_hash for f in findings)


def test_scan_text_ignores_placeholders_and_example_values():
    text = """
    API_KEY=example
    TOKEN=<YOUR_TOKEN_HERE>
    PASSWORD=changeme
    SECRET_KEY=${SECRET_KEY}
    """
    findings = scan_text(text)
    assert findings == []


def test_entropy_detector_flags_high_entropy_token():
    text = "token = 'A1b2C3d4E5f6G7h8I9j0K1l2M3n4O5p6Q7r8S9t0'"
    findings = scan_text(text, config=ScanConfig(enable_entropy=True, entropy_threshold=4.0))
    assert any(f.rule == "high_entropy_string" for f in findings)


def test_scan_file_supports_allowlist_path_and_content(tmp_path: Path):
    p = tmp_path / "fixtures" / "sample.txt"
    p.parent.mkdir(parents=True)
    p.write_text("GITHUB_TOKEN=ghp_abcdefghijklmnopqrstuvwxyz0123456789\n", encoding="utf-8")

    findings = scan_file(p)
    assert findings

    cfg = ScanConfig(allowlist_paths=["fixtures/"])
    assert scan_file(p, config=cfg) == []

    cfg2 = ScanConfig(allowlist_patterns=[r"ghp_abcdefghijklmnopqrstuvwxyz0123456789"])
    assert scan_file(p, config=cfg2) == []


def test_scan_git_history_finds_secret_in_old_commit(tmp_path: Path):
    repo = tmp_path / "repo"
    repo.mkdir()
    subprocess.run(["git", "init"], cwd=repo, check=True, capture_output=True, text=True)
    subprocess.run(["git", "config", "user.email", "test@example.com"], cwd=repo, check=True)
    subprocess.run(["git", "config", "user.name", "Test"], cwd=repo, check=True)
    (repo / "app.py").write_text("API_KEY = 'safe'\n", encoding="utf-8")
    subprocess.run(["git", "add", "app.py"], cwd=repo, check=True)
    subprocess.run(["git", "commit", "-m", "init"], cwd=repo, check=True, capture_output=True, text=True)
    (repo / "app.py").write_text("API_KEY = 'ghp_abcdefghijklmnopqrstuvwxyz0123456789'\n", encoding="utf-8")
    subprocess.run(["git", "add", "app.py"], cwd=repo, check=True)
    subprocess.run(["git", "commit", "-m", "add key"], cwd=repo, check=True, capture_output=True, text=True)
    (repo / "app.py").write_text("API_KEY = 'safe'\n", encoding="utf-8")
    subprocess.run(["git", "add", "app.py"], cwd=repo, check=True)
    subprocess.run(["git", "commit", "-m", "remove key"], cwd=repo, check=True, capture_output=True, text=True)

    findings = scan_git_history(repo, max_commits=10)
    assert any(f.rule == "github_token" for f in findings)
    assert all("ghp_abcdefghijklmnopqrstuvwxyz0123456789" not in json.dumps(f.as_dict()) for f in findings)
