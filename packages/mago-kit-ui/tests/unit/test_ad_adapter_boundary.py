"""
Module: packages/mago-kit-ui/tests/unit/test_ad_adapter_boundary.py

Repository documentation for the Open MAGO Kit codebase.
"""

from __future__ import annotations

import pytest

from adapters.ad import ADAdapter, ADAdapterRegistry, AdapterNotConfiguredError, ADCommand


class DemoAD(ADAdapter):
    name = "demo-ad"
    tool = "demo"
    mode = "external-wrapper"

    def build_command(self, action: str, target: str, **kwargs) -> ADCommand:
        if action != "enumerate-users":
            raise ValueError("unsupported action")
        return ADCommand([self.tool, "--target", target, "--action", action], requires_confirmation=True, description="Enumerate users")


def test_ad_adapter_contract_and_registry():
    reg = ADAdapterRegistry()
    reg.register(DemoAD())
    cmd = reg.build("demo-ad", "enumerate-users", "dc.local")
    assert cmd.argv[:2] == ["demo", "--target"]
    assert cmd.requires_confirmation is True
    assert cmd.mode == "external-wrapper"
    with pytest.raises(AdapterNotConfiguredError):
        reg.build("missing", "enumerate-users", "dc.local")
