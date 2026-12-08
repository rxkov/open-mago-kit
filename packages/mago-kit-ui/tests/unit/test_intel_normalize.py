"""
Module: packages/mago-kit-ui/tests/unit/test_intel_normalize.py

Repository documentation for the Open MAGO Kit codebase.
"""

from __future__ import annotations

from intel.normalize import dedupe_iocs, normalize_ioc, to_stix_bundle


def test_normalize_and_dedupe_iocs():
    raw = [
        {"type": "ip", "value": "1.2.3.4", "source": "feedA", "confidence": 80},
        {"type": "ipv4", "value": "1.2.3.4", "source": "feedB", "confidence": 60},
        {"type": "domain", "value": "Example.COM", "source": "feedA", "confidence": 70},
    ]
    norms = [normalize_ioc(r) for r in raw]
    deduped = dedupe_iocs(norms)
    assert len(deduped) == 2
    ip = next(i for i in deduped if i.ioc_type == "ipv4")
    assert ip.confidence >= 80
    assert set(ip.sources) == {"feedA", "feedB"}
    dom = next(i for i in deduped if i.ioc_type == "domain")
    assert dom.value == "example.com"


def test_to_stix_bundle_minimal():
    iocs = [normalize_ioc({"type": "url", "value": "https://evil.test/x", "source": "feedA", "confidence": 90})]
    bundle = to_stix_bundle(iocs)
    assert bundle["type"] == "bundle"
    assert bundle["objects"][0]["type"] == "indicator"
    assert "url:value" in bundle["objects"][0]["pattern"]
