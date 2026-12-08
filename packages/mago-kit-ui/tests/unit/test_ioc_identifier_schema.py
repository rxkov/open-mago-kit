"""T023 [US3] RED: IOC output schema."""
from __future__ import annotations


def test_scan_text_returns_result_schema():
    from intel.ioc import scan_text

    r = scan_text("admin@example.com")
    assert hasattr(r, "matches")
    assert hasattr(r, "stats")
    assert isinstance(r.matches, list)
    assert isinstance(r.stats, dict)


def test_match_has_required_fields():
    from intel.ioc import scan_text

    r = scan_text("admin@example.com 192.0.2.1")
    assert r.matches
    m = r.matches[0]
    for field in ["type", "value", "normalized", "start", "end", "confidence", "rule"]:
        assert hasattr(m, field), field
    assert isinstance(m.start, int)
    assert isinstance(m.end, int)
    assert 0.0 <= float(m.confidence) <= 1.0
