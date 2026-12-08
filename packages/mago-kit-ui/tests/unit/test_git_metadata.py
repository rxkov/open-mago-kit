"""
Module: packages/mago-kit-ui/tests/unit/test_git_metadata.py

Repository documentation for the Open MAGO Kit codebase.
"""

from __future__ import annotations

import zlib
from pathlib import Path

from forensics.git_metadata import parse_git_metadata


def _write_commit(git_dir: Path, sha: str, message: str = 'test commit') -> None:
    body = (
        "tree 4b825dc642cb6eb9a060e54bf8d69288fbee4904\n"
        "author Test <test@example.com> 1700000000 +0000\n"
        "committer Test <test@example.com> 1700000000 +0000\n"
        f"\n{message}\n"
    ).encode()
    raw = b"commit " + str(len(body)).encode() + b"\x00" + body
    obj = git_dir / 'objects' / sha[:2] / sha[2:]
    obj.parent.mkdir(parents=True, exist_ok=True)
    obj.write_bytes(zlib.compress(raw))


def test_parse_git_metadata_reads_head_remote_and_commit(tmp_path):
    git_dir = tmp_path / '.git'
    (git_dir / 'refs' / 'heads').mkdir(parents=True)
    (git_dir / 'config').write_text(
        '[core]\n\trepositoryformatversion = 0\n'
        '[remote "origin"]\n\turl = git@example.com:org/repo.git\n\tfetch = +refs/heads/*:refs/remotes/origin/*\n'
        '[branch "main"]\n\tremote = origin\n\tmerge = refs/heads/main\n'
    )
    sha = '0123456789abcdef0123456789abcdef01234567'
    (git_dir / 'HEAD').write_text('ref: refs/heads/main\n')
    (git_dir / 'refs' / 'heads' / 'main').write_text(sha + '\n')
    _write_commit(git_dir, sha, 'initial commit')

    res = parse_git_metadata(str(tmp_path))
    assert res['exists'] is True
    assert res['head']['ref'] == 'refs/heads/main'
    assert res['head']['commit'] == sha
    assert res['remotes'][0]['url'] == 'git@example.com:org/repo.git'
    assert res['commit']['sha'] == sha
    assert res['commit']['message'] == 'initial commit'
