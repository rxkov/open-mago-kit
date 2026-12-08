"""
Module: packages/mago-kit-ui/tests/unit/test_entropy.py

Repository documentation for the Open MAGO Kit codebase.
"""

from pathlib import Path

from forensics.entropy import analyze_entropy, shannon_entropy


def test_shannon_entropy_basic():
    assert shannon_entropy(b"") == 0.0
    assert shannon_entropy(b"\x00" * 100) == 0.0
    # random-ish/high entropy
    import os
    data = os.urandom(4096)
    assert shannon_entropy(data) > 7.5


def test_analyze_entropy_file(tmp_path: Path):
    p = tmp_path / "low.bin"
    p.write_bytes(b"A" * 8192)
    res = analyze_entropy(p, chunk_size=4096)
    assert res["entropy"] < 1.0
    assert res["high_entropy"] is False
    assert res["high_chunk_count"] == 0
    assert len(res["chunks"]) == 2
