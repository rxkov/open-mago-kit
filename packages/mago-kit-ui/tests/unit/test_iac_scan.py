"""
Module: packages/mago-kit-ui/tests/unit/test_iac_scan.py

Repository documentation for the Open MAGO Kit codebase.
"""

from defense.iac_scan import scan_path, scan_text


def test_dockerfile_latest_and_secret():
    content = """FROM python:latest\nENV API_KEY=supersecret\nUSER root\n"""
    findings = scan_text(content, "Dockerfile", "dockerfile")
    ids = {f["rule_id"] for f in findings}
    assert "IAC001" in ids
    assert "IAC004" in ids


def test_terraform_public_ingress(tmp_path):
    f = tmp_path / "main.tf"
    f.write_text('resource "aws_security_group" "x" { ingress { cidr_blocks = ["0.0.0.0/0"] } }\n')
    res = scan_path(tmp_path)
    assert any(x["rule_id"] == "IAC010" for x in res["findings"])
