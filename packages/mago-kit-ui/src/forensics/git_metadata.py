"""Native Git metadata parser (local .git directory)."""
from __future__ import annotations

import configparser
import re
import zlib
from pathlib import Path
from typing import Any

from core.contracts import ToolBase, ToolMeta, ToolResult


def _read_text(path: Path) -> str:
    try:
        return path.read_text(encoding='utf-8', errors='replace').strip()
    except OSError:
        return ''


def parse_git_config(repo_path: Path) -> dict[str, Any]:
    config_path = repo_path / '.git' / 'config'
    if not config_path.exists():
        config_path = repo_path / 'config'  # bare repo
    parser = configparser.ConfigParser()
    data: dict[str, Any] = {'path': str(config_path), 'remotes': [], 'branches': []}
    try:
        parser.read(config_path)
    except Exception as e:
        data['error'] = str(e)
        return data
    for section in parser.sections():
        if section.startswith('remote "'):
            name = section[len('remote "'):-1]
            data['remotes'].append({
                'name': name,
                'url': parser.get(section, 'url', fallback=''),
                'fetch': parser.get(section, 'fetch', fallback=''),
            })
        elif section.startswith('branch "'):
            name = section[len('branch "'):-1]
            data['branches'].append({
                'name': name,
                'remote': parser.get(section, 'remote', fallback=''),
                'merge': parser.get(section, 'merge', fallback=''),
            })
    return data


def parse_head(repo_path: Path) -> dict[str, Any]:
    git_dir = repo_path / '.git' if (repo_path / '.git').exists() else repo_path
    head = _read_text(git_dir / 'HEAD')
    result: dict[str, Any] = {'head': head, 'ref': None, 'commit': None}
    if head.startswith('ref: '):
        ref = head[5:].strip()
        result['ref'] = ref
        ref_path = git_dir / ref
        commit = _read_text(ref_path)
        if not commit:
            # try packed-refs
            packed = _read_text(git_dir / 'packed-refs')
            for line in packed.splitlines():
                if line.startswith('#') or line.startswith('^') or ' ' not in line:
                    continue
                sha, refname = line.split(' ', 1)
                if refname.strip() == ref:
                    commit = sha.strip()
                    break
        result['commit'] = commit or None
    elif re.fullmatch(r'[0-9a-f]{40}', head):
        result['commit'] = head
    return result


def parse_commit_object(repo_path: Path, sha: str) -> dict[str, Any] | None:
    if not re.fullmatch(r'[0-9a-f]{40}', sha or ''):
        return None
    git_dir = repo_path / '.git' if (repo_path / '.git').exists() else repo_path
    obj_path = git_dir / 'objects' / sha[:2] / sha[2:]
    if not obj_path.exists():
        return None
    try:
        raw = zlib.decompress(obj_path.read_bytes())
    except Exception:
        return None
    # raw like b"commit 123\0tree ...\nparent ...\nauthor ...\ncommitter ...\n\nmsg"
    nul = raw.find(b'\x00')
    body = raw[nul + 1:] if nul != -1 else raw
    text = body.decode('utf-8', errors='replace')
    info: dict[str, Any] = {'sha': sha}
    for line in text.splitlines():
        if not line:
            break
        if ':' in line or line.startswith(('tree ', 'parent ', 'author ', 'committer ')):
            key, _, value = line.partition(' ')
            info.setdefault(key, value)
    # message after blank line
    parts = text.split('\n\n', 1)
    if len(parts) == 2:
        info['message'] = parts[1].strip()[:500]
    return info


def parse_git_metadata(target: str) -> dict[str, Any]:
    repo_path = Path(target).expanduser().resolve()
    git_dir = repo_path / '.git' if (repo_path / '.git').exists() else repo_path
    if not git_dir.exists():
        return {'target': str(repo_path), 'exists': False, 'error': 'git metadata not found'}
    head = parse_head(repo_path)
    config = parse_git_config(repo_path)
    commit = parse_commit_object(repo_path, head.get('commit') or '')
    return {
        'target': str(repo_path),
        'exists': True,
        'git_dir': str(git_dir),
        'head': head,
        'remotes': config.get('remotes', []),
        'branches': config.get('branches', []),
        'commit': commit,
        'config_error': config.get('error'),
    }


class GitMetadata(ToolBase):
    def meta(self) -> ToolMeta:
        return ToolMeta(
            name="git_metadata",
            description="Parse local Git metadata (HEAD, remotes, branches, commit object)",
            input_types=["path", "repo"],
            category="forensics",
            mode="passive",
            credit_cost=1,
        )

    def execute(self, target: str, flags: list[str] | None = None) -> ToolResult:
        res = parse_git_metadata(target)
        ok = bool(res.get('exists'))
        findings = []
        for remote in res.get('remotes', []):
            if remote.get('url'):
                findings.append({'type': 'remote', 'name': remote['name'], 'url': remote['url']})
        if res.get('commit'):
            findings.append({'type': 'commit', 'sha': res['commit'].get('sha')})
        return ToolResult(score=100 if ok else 0, flags=['git_metadata'], data=res, report={'findings': findings})


if __name__ == '__main__':  # pragma: no cover
    GitMetadata().main()
