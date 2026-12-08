"""T010 [US1] RED: optional deps must be guarded/lazy; no removed spy_* imports."""
from __future__ import annotations

import ast
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
SRC = ROOT / "src"

REMOVED_MODULES = {"spy_discovery", "spy_runner"}
# Packages that must not be top-level required in default import paths unless declared/guarded.
OPTIONAL_PACKAGES = {
    "shodan", "playwright", "imagehash", "PIL", "boto3", "botocore",
    "azure", "google", "whois",
}


def _top_level_imports(path: Path) -> set[str]:
    tree = ast.parse(path.read_text())
    mods: set[str] = set()
    for node in tree.body:
        if isinstance(node, ast.Import):
            for alias in node.names:
                mods.add(alias.name.split(".")[0])
        elif isinstance(node, ast.ImportFrom) and node.level == 0 and node.module:
            mods.add(node.module.split(".")[0])
    return mods


def test_no_removed_spy_modules_imported():
    offenders = []
    for path in SRC.rglob("*.py"):
        mods = _top_level_imports(path)
        hit = mods & REMOVED_MODULES
        if hit:
            offenders.append(f"{path.relative_to(ROOT)}: {sorted(hit)}")
    assert not offenders, "Removed modules imported:\n" + "\n".join(offenders)


def test_optional_packages_not_imported_at_top_level():
    offenders = []
    for path in SRC.rglob("*.py"):
        mods = _top_level_imports(path)
        hit = mods & OPTIONAL_PACKAGES
        if hit:
            offenders.append(f"{path.relative_to(ROOT)}: {sorted(hit)}")
    assert not offenders, "Optional packages imported at top level (must be lazy/guarded):\n" + "\n".join(offenders)
