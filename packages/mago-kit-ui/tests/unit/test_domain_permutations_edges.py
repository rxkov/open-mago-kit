"""T029 [US4] RED: edge cases."""
from __future__ import annotations

import pytest

from recon.domain.permutations import generate


def test_deterministic_and_deduped():
    a = [r.domain for r in generate("example.com", algorithms=["omission"])]
    b = [r.domain for r in generate("example.com", algorithms=["omission"])]
    assert a == b
    assert len(a) == len(set(a))


def test_limit_enforced():
    r = generate("example.com", limit=10)
    assert len(r) <= 10


def test_idn_punycode_normalized():
    r = generate("exämple.com", algorithms=["addition"], limit=50)
    assert isinstance(r, list)
    # should not crash; ascii_domain should be present
    if r:
        assert hasattr(r[0], "ascii_domain")


def test_invalid_domain_raises():
    with pytest.raises(ValueError):
        generate("not_a_domain", algorithms=["addition"])
