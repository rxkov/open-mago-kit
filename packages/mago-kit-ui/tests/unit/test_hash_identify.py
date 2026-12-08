"""
Module: packages/mago-kit-ui/tests/unit/test_hash_identify.py

Repository documentation for the Open MAGO Kit codebase.
"""

from __future__ import annotations

from crypto.hash_identify import identify_hash


def test_identify_hash_md5():
    res = identify_hash("5d41402abc4b2a76b9719d911017c592")
    assert any(c["name"] == "md5" for c in res["candidates"])
