"""
Module: packages/mago-kit-ui/tests/unit/test_dns_permute.py

Repository documentation for the Open MAGO Kit codebase.
"""

from __future__ import annotations

from recon.dns_permute import _labels_from_hosts, generate_permutations


def test_labels_from_hosts_extracts_prefixes():
    labels = _labels_from_hosts(["api.dev.example.com", "www.example.com", "other.net"], "example.com")
    assert "api" in labels
    assert "dev" in labels
    assert "www" in labels


def test_generate_permutations_is_bounded_and_contains_expected():
    out = generate_permutations(
        "example.com",
        known_hosts=["api.example.com"],
        words=["dev"],
        limit=50,
    )
    assert len(out) <= 50
    assert "dev-api.example.com" in out
    assert "api-dev.example.com" in out
    assert "api1.example.com" in out
    assert all(name.endswith(".example.com") for name in out)
