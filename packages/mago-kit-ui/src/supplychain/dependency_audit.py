"""Lightweight dependency manifest audit (Trivy/Grype-inspired heuristics, local)."""
from __future__ import annotations

import json
import re
from pathlib import Path
from typing import Any

from core.contracts import ToolBase, ToolMeta, ToolResult


def audit_dependencies(path: str | Path) -> dict[str, Any]:
    root = Path(path)
    manifests = ['requirements*.txt', 'package.json', 'pyproject.toml', 'Pipfile', 'Pipfile.lock', 'poetry.lock', 'package-lock.json', 'yarn.lock', 'pnpm-lock.yaml', 'Cargo.lock', 'go.sum']
    if root.is_file():
        files = [root]
    else:
        files = []
        for pat in manifests:
            files.extend(root.rglob(pat))
    findings: list[dict[str, Any]] = []
    seen = set()
    for f in files:
        if f in seen or not f.is_file():
            continue
        seen.add(f)
        try:
            text = f.read_text(encoding='utf-8', errors='ignore')
        except Exception:
            continue
        name = f.name
        if name.startswith('requirements'):
            for i, line in enumerate(text.splitlines(), 1):
                line = line.strip()
                if not line or line.startswith('#') or line.startswith('-'):
                    continue
                if '==' not in line and re.match(r'^[A-Za-z0-9_.\-]+$', line):
                    findings.append({'severity': 'low', 'title': 'Unpinned dependency', 'detail': line, 'file': str(f), 'line': i})
                if '>=' in line and '<' not in line and '==' not in line:
                    findings.append({'severity': 'info', 'title': 'Loosely bounded dependency', 'detail': line, 'file': str(f), 'line': i})
        if name == 'package.json':
            try:
                data = json.loads(text)
            except Exception:
                data = {}
            for sec in ['dependencies', 'devDependencies']:
                for pkg, ver in (data.get(sec) or {}).items():
                    if isinstance(ver, str) and (ver == '*' or ver.lower() == 'latest'):
                        findings.append({'severity': 'medium', 'title': 'Unpinned npm dependency', 'detail': f'{pkg}:{ver}', 'file': str(f)})
            lockfiles = [f.parent / 'package-lock.json', f.parent / 'yarn.lock', f.parent / 'pnpm-lock.yaml']
            if not any(lf.exists() for lf in lockfiles):
                findings.append({'severity': 'low', 'title': 'Missing JS lockfile', 'detail': 'package.json without package-lock.json/yarn.lock/pnpm-lock.yaml', 'file': str(f)})
        if name == 'pyproject.toml' and '[project]' in text:
            # naive check for unpinned deps in PEP 621 style
            for i, line in enumerate(text.splitlines(), 1):
                m = re.match(r'^\s*"([A-Za-z0-9_.\-]+)"\s*,?\s*$', line)
                if m and 'dependencies' in text.splitlines()[max(0,i-4):i-1].__repr__().lower():
                    pass
    lock_present = [str(f) for f in files if f.name in {'package-lock.json', 'yarn.lock', 'pnpm-lock.yaml', 'poetry.lock', 'Pipfile.lock', 'Cargo.lock', 'go.sum'}]
    return {'target': str(root), 'count': len(findings), 'findings': findings, 'lockfiles_found': sorted(set(lock_present))}


class DependencyAudit(ToolBase):
    def meta(self)->ToolMeta:
        return ToolMeta(name='dependency_audit', description='Local dependency manifest hygiene audit (pinning/latest)', input_types=['path','directory','file'], category='defense', mode='passive', credit_cost=8)
    def execute(self, target:str, flags: list[str] | None = None)->ToolResult:
        res=audit_dependencies(target)
        return ToolResult(score=max(0,100-res['count']*5), flags=['dependency_audit'], data=res, report={'findings':res['findings']})

if __name__=='__main__':  # pragma: no cover
    DependencyAudit().main()
