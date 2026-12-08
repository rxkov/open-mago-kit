"""
Module: packages/mago-kit-ui/tests/unit/test_audit_parse.py

Repository documentation for the Open MAGO Kit codebase.
"""

import json

from supplychain.audit_parse import parse_audit_report


def test_parse_pip_audit(tmp_path):
    p = tmp_path / "pip-audit.json"
    p.write_text(json.dumps({
        "dependencies": [
            {"name": "requests", "version": "2.25.1", "vulns": [
                {"id": "PYSEC-2023-74", "fix_versions": ["2.31.0"], "description": "test"}
            ]},
            {"name": "flask", "version": "2.0.0", "vulns": []},
        ]
    }))
    res = parse_audit_report(p)
    assert res["format"] == "pip-audit"
    assert res["count"] == 1
    assert res["findings"][0]["package"] == "requests"
    assert res["findings"][0]["id"] == "PYSEC-2023-74"


def test_parse_npm_audit_v2(tmp_path):
    p = tmp_path / "npm-audit.json"
    p.write_text(json.dumps({
        "vulnerabilities": {
            "lodash": {
                "name": "lodash",
                "severity": "high",
                "via": [{"source": 123, "name": "lodash", "title": "Prototype Pollution", "url": "https://ghsa"}],
                "fixAvailable": {"name": "lodash", "version": "4.17.21"}
            }
        }
    }))
    res = parse_audit_report(p)
    assert res["format"] == "npm-audit"
    assert res["count"] == 1
    assert res["findings"][0]["package"] == "lodash"
    assert res["findings"][0]["severity"] == "high"
