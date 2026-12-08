"""
Module: packages/mago-kit-ui/tests/unit/test_mitre_map.py

Repository documentation for the Open MAGO Kit codebase.
"""

from intel.mitre_map import mitre_lookup


def test_mitre_lookup_tool():
    res = mitre_lookup("dns_deep", mode="tool")
    assert res["mode"] == "tool"
    ids = {t["id"] for t in res["techniques"]}
    assert "T1590.002" in ids


def test_mitre_lookup_technique():
    res = mitre_lookup("T1190", mode="technique")
    assert res["mode"] == "technique"
    assert "xss_probe" in res["tools"] or len(res["tools"]) > 0


def test_mitre_lookup_layer():
    res = mitre_lookup("dns_deep,xss_probe", mode="layer")
    assert res["mode"] == "layer"
    assert res["technique_count"] >= 1
    assert "techniques" in res["layer"]
