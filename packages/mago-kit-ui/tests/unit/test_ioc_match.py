"""
Module: packages/mago-kit-ui/tests/unit/test_ioc_match.py

Repository documentation for the Open MAGO Kit codebase.
"""

from pathlib import Path

from intel.ioc_match import load_indicators, match_iocs


def test_match_iocs_text():
    text = "Connection to evil.example.com and 1.2.3.4 observed"
    res = match_iocs(text, ["evil.example.com", "5.6.7.8", "1.2.3.4"])
    assert res["indicator_count"] == 3
    assert res["hit_count"] == 2
    hits = {h["indicator"] for h in res["hits"]}
    assert "evil.example.com" in hits
    assert "1.2.3.4" in hits


def test_load_indicators_file(tmp_path: Path):
    p = tmp_path / "iocs.txt"
    p.write_text("# comment\nEvil.EXAMPLE.com\nhttps://bad.test/path/\n\n1.2.3.4\n")
    inds = load_indicators(p)
    assert "evil.example.com" in inds
    assert "bad.test/path" in inds
    assert "1.2.3.4" in inds
