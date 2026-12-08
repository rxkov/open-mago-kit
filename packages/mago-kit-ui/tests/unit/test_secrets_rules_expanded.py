"""
Module: packages/mago-kit-ui/tests/unit/test_secrets_rules_expanded.py

Repository documentation for the Open MAGO Kit codebase.
"""

from defense.secrets.scanner import scan_text


def test_expanded_secret_rules_detect_common_tokens():
    sample = """
    GCP=AIzaSyA1234567890abcdefGHIJKLMNopqrstuv
    SLACK=https://hooks.slack.com/services/T00000000/B00000000/XXXXXXXXXXXXXXXXXXXXXXXX
    SG=SG.abcdefghijklmnop.qrstuvwxyzabcdefghijklmnop
    DB=postgres://user:pass@example.com:5432/db
    """
    findings = scan_text(sample, "sample.txt")
    rules = {f.rule for f in findings}
    assert "gcp_api_key" in rules
    assert "slack_webhook" in rules
    assert "sendgrid_api_key" in rules
    assert "database_uri" in rules
