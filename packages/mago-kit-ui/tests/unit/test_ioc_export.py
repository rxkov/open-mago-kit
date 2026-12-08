import json

from intel.ioc_export import export_iocs


def test_ioc_export_csv():
    res = export_iocs("visit 1.2.3.4 and evil.example.com", fmt="csv")
    assert res["format"] == "csv"
    assert "type,value,confidence" in res["output"]
    assert res["count"] >= 1


def test_ioc_export_jsonl():
    res = export_iocs("visit 1.2.3.4", fmt="jsonl")
    assert res["format"] == "jsonl"
    lines = [json.loads(line) for line in res["output"].splitlines() if line.strip()]
    assert len(lines) == res["count"]
    assert any("1.2.3.4" in i.get("value", "") for i in lines)
