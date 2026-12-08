"""T009 [US1] RED: web_recon_pipeline must not import removed spy_* modules."""
from __future__ import annotations

import sys


def test_module_imports_without_spy_discovery():
    # Importing the module itself should not pull in removed spy_* modules.
    for mod in ["spy_discovery", "spy_runner"]:
        sys.modules.pop(mod, None)
    import importlib

    import web.fuzzing.web_recon_pipeline as wrp
    importlib.reload(wrp)
    assert hasattr(wrp, "WebReconPipeline")


def test_execute_does_not_import_removed_spy_modules(monkeypatch):
    for mod in ["spy_discovery", "spy_runner"]:
        sys.modules.pop(mod, None)

    # Make any accidental import of removed modules fail loudly.
    import builtins
    real_import = builtins.__import__

    def guarded_import(name, *args, **kwargs):
        if name in {"spy_discovery", "spy_runner"}:
            raise AssertionError(f"removed module imported: {name}")
        return real_import(name, *args, **kwargs)

    monkeypatch.setattr(builtins, "__import__", guarded_import)

    from web.fuzzing.web_recon_pipeline import WebReconPipeline

    tool = WebReconPipeline()
    result = tool.execute("example.com", ["--phases=missing_phase"])

    assert result is not None
    assert isinstance(result.data, dict)
    assert result.data.get("domain") == "example.com"
    assert "results" in result.data
    # Missing/unavailable phases should be reported structurally, not crash.
    phase_result = result.data["results"].get("missing_phase", {})
    assert "error" in phase_result or "status" in phase_result


def test_every_registered_phase_resolves():
    from web.fuzzing.web_recon_pipeline import _PHASE_REGISTRY, _resolve_phase

    for phase in _PHASE_REGISTRY:
        cls, err = _resolve_phase(phase)
        assert err is None, f"{phase} failed: {err}"
        assert cls is not None
