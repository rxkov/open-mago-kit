"""
Module: packages/mago-kit-ui/tests/unit/test_ioc_extract_tool.py

Repository documentation for the Open MAGO Kit codebase.
"""

from intel.ioc_extract import extract_iocs


def test_extract_iocs_finds_ip_and_cve():
    res = extract_iocs("hit 1.2.3.4 CVE-2021-44228")
    types = {i["type"] for i in res["iocs"]}
    assert "ipv4" in types or "ip" in types or any("1.2.3.4" in i["value"] for i in res["iocs"])
    assert any(i["type"]=="cve" for i in res["iocs"])
