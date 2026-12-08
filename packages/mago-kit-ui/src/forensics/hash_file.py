"""File hashing utility (forensics/integrity, native)."""
from __future__ import annotations

import hashlib
from pathlib import Path
from typing import Any

from core.contracts import ToolBase, ToolMeta, ToolResult

ALGOS = ['md5','sha1','sha256','sha512']

def hash_file(path: str | Path, algos: list[str] | None = None) -> dict[str, Any]:
    p = Path(path)
    data = p.read_bytes()
    algos = algos or ALGOS
    out = {a: hashlib.new(a, data).hexdigest() for a in algos if a in hashlib.algorithms_available}
    return {'path': str(p), 'size': len(data), 'hashes': out}


class HashFile(ToolBase):
    def meta(self)->ToolMeta:
        return ToolMeta(name='hash_file', description='Compute file hashes (md5/sha1/sha256/sha512)', input_types=['file','path'], category='forensics', mode='passive', credit_cost=2)
    def execute(self, target:str, flags: list[str] | None = None)->ToolResult:
        res=hash_file(target)
        return ToolResult(score=0, flags=['hash_file'], data=res, report={'findings':[{'algo':k,'hash':v} for k,v in res['hashes'].items()]})

if __name__=='__main__':  # pragma: no cover
    HashFile().main()
