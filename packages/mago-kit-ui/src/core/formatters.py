"""Structured output formatters — SARIF, CSV, JSON-LD."""

from __future__ import annotations

import csv
import io
from datetime import UTC, datetime
from typing import Any


def to_sarif(results: list[dict[str, Any]], target: str) -> dict:
    """Convert pipeline results to SARIF 2.1.0 format."""
    now = datetime.now(UTC).strftime("%Y-%m-%dT%H:%M:%SZ")
    runs = []
    for r in results:
        rj = r.get("result_json", {})
        rules = []
        results_list = []

        # Convert CVEs to SARIF rules + results
        for cve in rj.get("cves", []):
            cve_id = cve.get("id", "UNKNOWN")
            rules.append(
                {
                    "id": cve_id,
                    "shortDescription": {"text": f"Vulnerability {cve_id}"},
                    "defaultConfiguration": {"level": "error"},
                }
            )
            results_list.append(
                {
                    "ruleId": cve_id,
                    "message": {"text": cve.get("description", f"Found {cve_id}")},
                    "locations": [{"physicalLocation": {"artifactLocation": {"uri": target}}}],
                }
            )

        # Convert vulnerabilities
        for vuln in rj.get("vulnerabilities", []):
            vuln_type = vuln.get("type", "UNKNOWN")
            rules.append(
                {
                    "id": vuln_type,
                    "shortDescription": {"text": vuln_type},
                    "defaultConfiguration": {"level": "warning"},
                }
            )
            results_list.append(
                {
                    "ruleId": vuln_type,
                    "message": {"text": vuln.get("detail", vuln_type)},
                    "locations": [{"physicalLocation": {"artifactLocation": {"uri": target}}}],
                }
            )

        # Convert injections
        for inj in rj.get("injections", []):
            inj_type = inj.get("type", "UNKNOWN")
            rules.append(
                {
                    "id": inj_type,
                    "shortDescription": {"text": f"Injection: {inj_type}"},
                    "defaultConfiguration": {"level": "error"},
                }
            )
            results_list.append(
                {
                    "ruleId": inj_type,
                    "message": {"text": f"{inj_type} in {inj.get('param', '?')}"},
                    "locations": [{"physicalLocation": {"artifactLocation": {"uri": target}}}],
                }
            )

        if rules or results_list:
            runs.append(
                {
                    "tool": {"driver": {"name": r.get("tool", "tool"), "version": "0.1.0"}},
                    "results": results_list,
                    "rules": rules,
                    "invocations": [
                        {"startTimeUtc": now, "endTimeUtc": now, "executionSuccessful": True}
                    ],
                }
            )

    return {
        "$schema": "https://raw.githubusercontent.com/oasis-tcs/sarif-spec/master/Schemata/sarif-schema-2.1.0.json",
        "version": "2.1.0",
        "runs": runs,
    }


def to_csv(results: list[dict[str, Any]]) -> str:
    """Convert results to CSV format."""
    output = io.StringIO()
    writer = csv.writer(output)
    writer.writerow(["tool", "domain", "target", "status", "elapsed_s", "findings"])
    for r in results:
        rj = r.get("result_json", {})
        findings = []
        for cve in rj.get("cves", []):
            findings.append(cve.get("id", "?"))
        for vuln in rj.get("vulnerabilities", []):
            findings.append(vuln.get("type", "?"))
        writer.writerow(
            [
                r.get("tool", ""),
                r.get("domain", ""),
                r.get("target", ""),
                r.get("status", ""),
                r.get("elapsed_s", 0),
                "; ".join(findings),
            ]
        )
    return output.getvalue()


def to_jsonld(results: list[dict[str, Any]], target: str) -> dict:
    """Convert results to JSON-LD format."""
    graph = []
    for r in results:
        node = {
            "@type": "SecurityTool",
            "name": r.get("tool", ""),
            "domain": r.get("domain", ""),
            "target": target,
            "status": r.get("status", ""),
            "elapsedSeconds": r.get("elapsed_s", 0),
        }
        rj = r.get("result_json", {})
        if rj.get("cves"):
            node["vulnerabilities"] = [{"@type": "Vulnerability", "identifier": c.get("id", "")} for c in rj["cves"]]
        if rj.get("ner_entities"):
            node["indicators"] = [{"@type": "Indicator", "type": e.get("type", ""), "value": e.get("value", "")} for e in rj["ner_entities"]]
        graph.append(node)

    return {
        "@context": "https://schema.org",
        "@graph": graph,
    }
