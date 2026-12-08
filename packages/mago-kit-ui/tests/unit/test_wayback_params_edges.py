"""T047 [US7] RED: edge cases."""
from __future__ import annotations

import pytest

from recon.url.wayback_params import mine


def test_invalid_domain_raises():
    with pytest.raises(ValueError):
        mine("bad domain")
