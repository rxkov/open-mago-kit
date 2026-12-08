"""
Module: packages/mago-kit-ui/tests/unit/test_ioc_parse.py

Repository documentation for the Open MAGO Kit codebase.
"""

from __future__ import annotations

from recon.ioc_parse import parse_iocs


def test_parse_iocs_extracts_common_indicators():
    text = """
    Visit https://example.com/path. Contact admin@example.com.
    IP 192.0.2.10 and CVE-2024-12345.
    md5 d41d8cd98f00b204e9800998ecf8427e
    sha1 da39a3ee5e6b4b0d3255bfef95601890afd80709
    sha256 """ + ("a" * 64) + """
    """
    res = parse_iocs(text)
    assert 'https://example.com/path' in res['urls']
    assert 'admin@example.com' in res['emails']
    assert '192.0.2.10' in res['ipv4']
    assert 'CVE-2024-12345' in res['cves']
    assert 'd41d8cd98f00b204e9800998ecf8427e' in res['hashes']['md5']
    assert 'da39a3ee5e6b4b0d3255bfef95601890afd80709' in res['hashes']['sha1']
    assert ('a' * 64) in res['hashes']['sha256']
    assert res['count'] >= 6
