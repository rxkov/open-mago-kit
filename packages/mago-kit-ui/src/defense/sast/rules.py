"""AST SAST rules."""
from __future__ import annotations

import ast

from defense.sast.models import SASTFinding


def _name(node: ast.AST) -> str:
    if isinstance(node, ast.Name):
        return node.id
    if isinstance(node, ast.Attribute):
        base = _name(node.value)
        return f"{base}.{node.attr}" if base else node.attr
    return ""


def check_eval_exec(node: ast.AST, filename: str) -> list[SASTFinding]:
    if isinstance(node, ast.Call):
        fn = _name(node.func).split(".")[-1]
        if fn in {"eval", "exec"}:
            return [SASTFinding("PY001", "high", "high", filename, node.lineno, f"Use of {fn}()")]
    return []


def check_subprocess_shell(node: ast.AST, filename: str) -> list[SASTFinding]:
    if isinstance(node, ast.Call):
        fn = _name(node.func)
        if fn.startswith("subprocess."):
            for kw in node.keywords:
                if kw.arg == "shell" and isinstance(kw.value, ast.Constant) and kw.value.value is True:
                    return [SASTFinding("PY002", "high", "medium", filename, node.lineno, "subprocess call with shell=True")]
    return []


def check_unsafe_yaml_pickle(node: ast.AST, filename: str) -> list[SASTFinding]:
    if isinstance(node, ast.Call):
        fn = _name(node.func)
        if fn in {"pickle.load", "pickle.loads"}:
            return [SASTFinding("PY003", "high", "high", filename, node.lineno, f"Unsafe deserialization: {fn}")]
        if fn == "yaml.load":
            safe = False
            for kw in node.keywords:
                if kw.arg == "Loader":
                    n = _name(kw.value)
                    if n.endswith("SafeLoader"):
                        safe = True
            if not safe:
                return [SASTFinding("PY003", "high", "medium", filename, node.lineno, "yaml.load without SafeLoader")]
    return []


def check_os_system(node: ast.AST, filename: str) -> list[SASTFinding]:
    if isinstance(node, ast.Call) and _name(node.func) == "os.system":
        return [SASTFinding("PY004", "medium", "high", filename, node.lineno, "Use of os.system()")]
    return []


def check_weak_hash(node: ast.AST, filename: str) -> list[SASTFinding]:
    if isinstance(node, ast.Call):
        fn = _name(node.func)
        if fn in {"hashlib.md5", "hashlib.sha1"}:
            return [SASTFinding("PY005", "low", "high", filename, node.lineno, f"Weak hash algorithm: {fn}")]
    return []


def check_requests_verify_false(node: ast.AST, filename: str) -> list[SASTFinding]:
    if isinstance(node, ast.Call):
        fn = _name(node.func)
        if fn.startswith("requests.") or fn in {"get", "post", "put", "patch", "delete", "request"}:
            for kw in node.keywords:
                if kw.arg == "verify" and isinstance(kw.value, ast.Constant) and kw.value.value is False:
                    return [SASTFinding("PY006", "medium", "high", filename, node.lineno, "requests call with verify=False")]
    return []


def check_mktemp(node: ast.AST, filename: str) -> list[SASTFinding]:
    if isinstance(node, ast.Call) and _name(node.func) in {"tempfile.mktemp"}:
        return [SASTFinding("PY007", "medium", "high", filename, node.lineno, "Use of tempfile.mktemp() is insecure")]
    return []


RULES = [
    check_eval_exec, check_subprocess_shell, check_unsafe_yaml_pickle,
    check_os_system, check_weak_hash, check_requests_verify_false, check_mktemp,
]
