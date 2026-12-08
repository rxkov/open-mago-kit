"""MITRE ATT&CK technique mapping + Navigator layer export."""

from __future__ import annotations

import json
from dataclasses import dataclass
from typing import Any


@dataclass
class Technique:
    id: str
    name: str
    tactic: str
    description: str = ""


# Technique catalog
_TECHNIQUES: dict[str, Technique] = {
    "T1590": Technique("T1590", "Gather Victim Network Information", "Reconnaissance"),
    "T1590.002": Technique("T1590.002", "DNS", "Reconnaissance"),
    "T1591": Technique("T1591", "Gather Victim Org Information", "Reconnaissance"),
    "T1589": Technique("T1589", "Gather Victim Identity Information", "Reconnaissance"),
    "T1596": Technique("T1596", "Search Open Technical Databases", "Reconnaissance"),
    "T1597": Technique("T1597", "Search Closed Sources", "Reconnaissance"),
    "T1593": Technique("T1593", "Search Open Websites / Domains", "Reconnaissance"),
    "T1583.001": Technique("T1583.001", "Acquire Infrastructure: Domains", "Resource Development"),
    "T1190": Technique("T1190", "Exploit Public-Facing Application", "Initial Access"),
    "T1133": Technique("T1133", "External Remote Services", "Initial Access"),
    "T1046": Technique("T1046", "Network Service Discovery", "Discovery"),
    "T1049": Technique("T1049", "System Network Connections Discovery", "Discovery"),
    "T1087": Technique("T1087", "Account Discovery", "Discovery"),
    "T1213": Technique("T1213", "Data from Information Repositories", "Collection"),
    "T1048": Technique("T1048", "Exfiltration Over Alternative Protocol", "Exfiltration"),
    "T1552": Technique("T1552", "Unsecured Credentials", "Credential Access"),
    "T1566": Technique("T1566", "Phishing", "Initial Access"),
    "T1059": Technique("T1059", "Command and Scripting Interpreter", "Execution"),
    "T1071": Technique("T1071", "Application Layer Protocol", "Command and Control"),
    "T1595": Technique("T1595", "Active Scanning", "Reconnaissance"),
    "T1595.002": Technique("T1595.002", "Vulnerability Scanning", "Reconnaissance"),
    "T1592": Technique("T1592", "Gather Victim Host Information", "Reconnaissance"),
    "T1189": Technique("T1189", "Drive-by Compromise", "Initial Access"),
    "T1530": Technique("T1530", "Data from Cloud Storage", "Collection"),
}

# Tool → technique IDs
_TOOL_TECHNIQUES: dict[str, list[str]] = {
    "dns_deep": ["T1590.002", "T1590"],
    "subdomain_enum": ["T1590.002", "T1596"],
    "subfinder_wrapper": ["T1590.002", "T1596"],
    "whois_osint": ["T1591", "T1590"],
    "cert_transparency": ["T1590.002", "T1596"],
    "passive_dns_history": ["T1590.002"],
    "ip_osint": ["T1590", "T1596"],
    "email_osint": ["T1589"],
    "username_hunt": ["T1589", "T1593"],
    "social_media_osint": ["T1589", "T1593"],
    "person_recon": ["T1589", "T1591"],
    "multi_osint": ["T1589", "T1591", "T1593"],
    "nuclei_safe": ["T1190"],
    "nuclei_wrapper": ["T1190"],
    "cors_exploit": ["T1190"],
    "xxe_scanner": ["T1190"],
    "lfi_rfi_scanner": ["T1190"],
    "idor_detector": ["T1190"],
    "jwt_scanner": ["T1190"],
    "ssrf_scanner": ["T1190"],
    "graphql_scanner": ["T1190"],
    "param_fuzzer": ["T1190"],
    "web_fuzzer": ["T1190"],
    "deserialization_scan": ["T1190"],
    "waf_bypass": ["T1190"],
    "subdomain_takeover": ["T1190"],
    "ldap_enum": ["T1046", "T1087"],
    "ad_lateral_movement": ["T1046", "T1049"],
    "kerberos_lateral": ["T1087"],
    "trufflehog_scanner": ["T1552"],
    "commit_leak_scanner": ["T1552", "T1213"],
    "github_dorks": ["T1552", "T1213"],
    "postman_leak": ["T1552"],
    "credential_search": ["T1552"],
    "threat_intel": ["T1596"],
    "threatfox_check": ["T1596"],
    "anti_forensics": ["T1048"],
    "wayback_urls": ["T1596", "T1593"],
    "dork_builder": ["T1593", "T1596"],
    "email_harvest": ["T1589", "T1593"],
    "dns_bruteforce": ["T1590.002", "T1590"],
    "dns_validator": ["T1590.002"],
    "vhost_discover": ["T1590", "T1596"],
    "graphql_audit": ["T1190"],
    "jwt_audit": ["T1190", "T1552"],
    "ssti_probe": ["T1190", "T1059"],
    "nosqli_probe": ["T1190"],
    "cmdi_probe": ["T1190", "T1059"],
    "xss_probe": ["T1190"],
    "smuggling_probe": ["T1190"],
    "open_redirect_probe": ["T1190"],
    "host_header_injection": ["T1190"],
    "git_exposure": ["T1552", "T1213"],
    "sourcemap_extract": ["T1213", "T1593"],
    "security_txt": ["T1593"],
    "robots_sitemap": ["T1593"],
    "sigma_lite": ["T1213"],
    "yara_lite": ["T1213"],
    "backup_discover": ["T1595", "T1592"],
    "crlf_probe": ["T1190"],
    "ssrf_probe": ["T1190"],
    "xxe_probe": ["T1190"],
    "lfi_probe": ["T1190"],
    "verb_tamper": ["T1190"],
    "http_probe": ["T1595", "T1592"],
    "form_extract": ["T1593", "T1592"],
    "cache_audit": ["T1592"],
    "api_spec_discover": ["T1595", "T1593"],
    "har_parse": ["T1213"],
    "rdap_lookup": ["T1591", "T1590"],
    "defang": ["T1213"],
    "secrets_scan": ["T1552"],
    "sast_scan": ["T1595.002"],
    "vuln_match": ["T1595.002"],
    "dep_confusion": ["T1195"],
    "cidr_info": ["T1590"],
    "scan_parse": ["T1046"],
    "csp_audit": ["T1592"],
    "cookie_audit": ["T1592"],
    "http_methods": ["T1595"],
    "clickjacking": ["T1189"],
    "server_info": ["T1592"],
    "ssl_audit": ["T1592"],
    "page_extract": ["T1593"],
    "dir_discover": ["T1595"],
    "param_discover": ["T1595"],
    "dns_records": ["T1590.002"],
    "crtsh_enum": ["T1596"],
    "domain_squat_check": ["T1583.001"],
    "ioc_extract": ["T1213"],
    "security_headers": ["T1592"],
    "waf_detect": ["T1592"],
    "tech_fingerprint": ["T1592"],
}


def _technique_obj(tid: str) -> dict[str, Any]:
    t = _TECHNIQUES.get(tid, Technique(tid, tid, "Unknown"))
    return {
        "techniqueID": t.id,
        "tactic": t.tactic.lower().replace(" ", "-").replace("&", "and"),
        "color": "#ff6666",
        "comment": t.name,
        "enabled": True,
        "score": 1,
        "showSubtechniques": True,
    }


class MITRE:
    @staticmethod
    def techniques_for_tool(tool: str) -> list[Technique]:
        return [_TECHNIQUES[tid] for tid in _TOOL_TECHNIQUES.get(tool, []) if tid in _TECHNIQUES]

    @staticmethod
    def tools_for_technique(tid: str) -> list[str]:
        return [t for t, ids in _TOOL_TECHNIQUES.items() if tid in ids]

    @staticmethod
    def navigator_layer(
        tools: list[str] | None = None, title: str = "SPY Coverage"
    ) -> dict[str, Any]:
        seen: set[str] = set()
        techniques: list[dict[str, Any]] = []
        tool_list = tools or list(_TOOL_TECHNIQUES.keys())
        for tool in tool_list:
            for tid in _TOOL_TECHNIQUES.get(tool, []):
                if tid not in seen:
                    seen.add(tid)
                    techniques.append(_technique_obj(tid))
        return {
            "name": title,
            "versions": {"attack": "14", "navigator": "4.9", "layer": "4.5"},
            "domain": "enterprise-attack",
            "description": f"SPY toolkit coverage — {len(tool_list)} tools mapped",
            "techniques": techniques,
            "gradient": {"colors": ["#ff6666", "#ff0000"], "minValue": 0, "maxValue": 1},
        }

    @staticmethod
    def to_json(layer: dict[str, Any]) -> str:
        return json.dumps(layer, indent=2)
