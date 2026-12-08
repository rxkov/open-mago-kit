"""Tool discovery and invocation for the MAGO-KIT CLI.

Tools are discovered in two shapes:

* :class:`core.contracts.ToolBase` subclasses (``meta`` + ``execute``).
* script-style modules exposing ``execute``/``run``/``scan``/``probe``/``main``.

Discovery skips modules that fail to import so one broken module cannot take
down the whole CLI. Invocation uses :mod:`inspect` to match each entry point's
real signature instead of guessing by catching :class:`TypeError`.
"""

from __future__ import annotations

import contextlib
import importlib
import inspect
import io
import json
import pkgutil
import sys
from dataclasses import asdict, is_dataclass
from types import SimpleNamespace
from typing import Any

TOOL_PACKAGES: tuple[str, ...] = (
    "web",
    "recon",
    "osint",
    "net",
    "cloud",
    "defense",
    "intel",
    "forensics",
    "crypto",
    "supplychain",
    "foundations",
)

SCRIPT_ENTRYPOINTS: tuple[str, ...] = ("execute", "main", "run", "scan", "probe")

_POSITIONAL = (inspect.Parameter.POSITIONAL_ONLY, inspect.Parameter.POSITIONAL_OR_KEYWORD)


class ScriptToolAdapter:
    """Expose a script-style module through the ``ToolBase``-like interface."""

    def __init__(self, name: str, module_name: str, description: str = "") -> None:
        self._name = name
        self._module_name = module_name
        self._description = description

    def meta(self) -> SimpleNamespace:
        return SimpleNamespace(name=self._name, description=self._description)

    def execute(self, target: str, flags: list[str] | None = None) -> Any:
        module = importlib.import_module(self._module_name)
        argv = list(flags or [])
        out_buf = io.StringIO()
        err_buf = io.StringIO()
        saved_argv = sys.argv
        sys.argv = [f"mago-kit-{self._name}", target, *argv]
        try:
            with contextlib.redirect_stdout(out_buf), contextlib.redirect_stderr(err_buf):
                result = invoke_script_module(module, target, argv)
        except SystemExit as exc:
            code = exc.code if isinstance(exc.code, int) else (0 if exc.code is None else 1)
            payload = _script_payload(code, out_buf.getvalue(), err_buf.getvalue())
            if code == 0:
                payload.pop("error", None)
                payload["status"] = "ok"
                return payload
            payload.setdefault("status", "error")
            payload.setdefault("error", f"SystemExit: {exc.code}")
            return payload
        finally:
            sys.argv = saved_argv
        return _script_payload(result, out_buf.getvalue(), err_buf.getvalue())


def _script_payload(result: Any, stdout: str, stderr: str = "") -> dict[str, Any]:
    """Turn a script tool's return value + stdout into a CLI envelope payload."""
    lines: list[Any] = []
    text: list[str] = []
    for line in stdout.splitlines():
        s = line.strip()
        if not s:
            continue
        if s.startswith(("RESULT_JSON:", "{")):
            raw = s.split(":", 1)[1].strip() if s.startswith("RESULT_JSON:") else s
            try:
                lines.append(json.loads(raw))
                continue
            except json.JSONDecodeError:
                pass
        text.append(line)

    if is_dataclass(result) and not isinstance(result, type):
        result = asdict(result)

    if isinstance(result, dict):
        payload: dict[str, Any] = dict(result)
        data = payload.get("data")
        if not isinstance(data, dict):
            data = {} if data is None else {"value": data}
            payload["data"] = data
    else:
        payload = {"data": {}}
        if result is not None:
            payload["data"]["value"] = result
        if isinstance(result, int) and result != 0:
            payload["status"] = "error"
            payload["error"] = f"exit_code={result}"

    if lines:
        payload["data"]["results"] = lines
        payload["data"]["count"] = len(lines)
    if text:
        payload["data"]["stdout"] = "\n".join(text)[:20_000]
    if stderr and stderr.strip():
        payload["data"]["stderr"] = stderr.strip()[:20_000]
        if payload.get("status") == "error" and not payload.get("error"):
            payload["error"] = stderr.strip()[:500]
    return payload


def _accepts_positional(fn: Any) -> tuple[int, bool]:
    """Return ``(positional_count, has_varargs)`` for a callable."""
    try:
        sig = inspect.signature(fn)
    except (TypeError, ValueError):
        return 0, True
    params = list(sig.parameters.values())
    positional = [p for p in params if p.kind in _POSITIONAL]
    has_varargs = any(p.kind == inspect.Parameter.VAR_POSITIONAL for p in params)
    return len(positional), has_varargs


def _main_wants_argv(fn: Any) -> bool:
    """True when a ``main`` entry point expects an argv list (argparse style)."""
    try:
        sig = inspect.signature(fn)
    except (TypeError, ValueError):
        return True
    for p in sig.parameters.values():
        if p.kind in _POSITIONAL:
            return p.name.lower() in ("argv", "args", "arguments")
        if p.kind == inspect.Parameter.VAR_POSITIONAL:
            return True
    return False


def _flag_values(flags: list[str]) -> dict[str, str | bool]:
    """Parse ``--name=value`` / ``--name`` flags into a name -> value map."""
    values: dict[str, str | bool] = {}
    for flag in flags:
        if not flag.startswith("--"):
            continue
        body = flag[2:]
        key, sep, value = body.partition("=")
        values[key.replace("-", "_")] = value if sep else True
    return values


def _coerce(value: str | bool, annotation: Any) -> Any:
    """Coerce a string flag value to an annotated primitive type."""
    if isinstance(value, bool):
        return value
    name = annotation if isinstance(annotation, str) else getattr(annotation, "__name__", "")
    try:
        if name == "bool":
            return value.lower() in ("1", "true", "yes", "on")
        if name == "int":
            return int(value)
        if name == "float":
            return float(value)
    except ValueError:
        raise ValueError(f"invalid value for {name}: {value!r}") from None
    return value


def _bind_call(fn: Any, target: str, flags: list[str]) -> Any:
    """Call a script entry point, mapping ``--flag`` values onto parameter names.

    Handles ``execute(target, flags)`` (ToolBase-style), ``execute(target, ...)``
    (options by name), and ``run/scan/probe(target, ...)`` uniformly.
    """
    try:
        sig = inspect.signature(fn)
    except (TypeError, ValueError):
        return fn(target, flags)

    values = _flag_values(flags)
    args: list[Any] = []
    kwargs: dict[str, Any] = {}
    consumed: set[str] = set()

    for idx, p in enumerate(sig.parameters.values()):
        if p.kind == inspect.Parameter.VAR_POSITIONAL:
            args.extend(flags)
            continue
        if p.kind not in _POSITIONAL:
            continue
        if idx == 0:
            args.append(target)
            consumed.add(p.name)
            continue
        if p.name in ("flags", "_flags", "args", "argv"):
            args.append(flags)
            consumed.add(p.name)
            continue
        if p.name in values:
            kwargs[p.name] = _coerce(values[p.name], p.annotation)
            consumed.add(p.name)
            continue
        if p.default is not inspect.Parameter.empty:
            continue
        # Bool flags are naturally optional (absence means False).
        name = p.annotation if isinstance(p.annotation, str) else getattr(p.annotation, "__name__", "")
        if name == "bool":
            kwargs[p.name] = False
            consumed.add(p.name)
            continue
        option = "--" + p.name.replace("_", "-")
        raise ValueError(f"missing required option {option}=VALUE")

    # Positional-only or unexpected parameters fall back to the raw flag list.
    if not args and not kwargs and flags:
        args = [target, flags]
    elif not args:
        args = [target]

    if flags and not any(name in ("flags", "args", "argv") for name in consumed):
        # Keep unparsed flags visible to entry points that accept **kwargs.
        if any(p.kind == inspect.Parameter.VAR_KEYWORD for p in sig.parameters.values()):
            kwargs.update({k: v for k, v in values.items() if k not in consumed})

    return fn(*args, **kwargs)


def _call_entry(name: str, fn: Any, target: str, flags: list[str]) -> Any:
    count, varargs = _accepts_positional(fn)

    if name == "main":
        # Argparse-style ``main(argv)`` gets a list; ``main(url)`` gets the string.
        if varargs or count >= 1:
            return fn([target, *flags]) if _main_wants_argv(fn) else fn(target)
        return fn()

    # ``execute``/``run``/``scan``/``probe`` take a target; extra params are
    # bound from ``--name=value`` flags, never guessed positionally.
    if count == 0 and not varargs:
        return fn()
    if count == 1 and not varargs:
        return fn(target)
    return _bind_call(fn, target, flags)


def invoke_script_module(module: Any, target: str, flags: list[str]) -> Any:
    """Invoke the first supported entry point on a script module."""
    for name in SCRIPT_ENTRYPOINTS:
        fn = getattr(module, name, None)
        if callable(fn):
            return _call_entry(name, fn, target, flags)
    raise RuntimeError(f"no executable entry found in {module.__name__}")


def _iter_package_modules(package_name: str):
    try:
        package = importlib.import_module(package_name)
    except Exception:
        return

    package_path = getattr(package, "__path__", None)
    if not package_path:
        return

    for modinfo in pkgutil.walk_packages(package_path, prefix=f"{package_name}."):
        if modinfo.name.rsplit(".", 1)[-1].startswith("_"):
            continue
        try:
            yield importlib.import_module(modinfo.name)
        except Exception:
            continue


def _discover_toolbase(module: Any, discovered: dict[str, Any]) -> None:
    for _, obj in inspect.getmembers(module, inspect.isclass):
        if obj.__module__ != module.__name__:
            continue
        if not hasattr(obj, "meta") or not hasattr(obj, "execute"):
            continue
        try:
            instance: Any = obj()
            meta = instance.meta()
            name = str(getattr(meta, "name", None) or obj.__name__)
        except Exception:
            continue
        discovered[name] = obj


def _discover_script_tool(module: Any, discovered: dict[str, Any]) -> None:
    if not any(callable(getattr(module, name, None)) for name in SCRIPT_ENTRYPOINTS):
        return
    name = str(getattr(module, "TOOL_NAME", None) or module.__name__.rsplit(".", 1)[-1])
    doc = inspect.getdoc(module) or ""
    description = doc.splitlines()[0].strip() if doc else ""
    discovered.setdefault(name, ScriptToolAdapter(name, module.__name__, description))


def discover_tools() -> dict[str, Any]:
    """Return every discoverable tool keyed by name."""
    discovered: dict[str, Any] = {}
    for package_name in TOOL_PACKAGES:
        for module in _iter_package_modules(package_name):
            _discover_toolbase(module, discovered)
            _discover_script_tool(module, discovered)
    return discovered


def result_to_dict(result: Any) -> dict[str, Any]:
    """Normalize a tool result into the fields the CLI envelope understands."""
    if result is None:
        return {"data": {}}
    if isinstance(result, bool):
        return {"data": {"value": result}}
    if isinstance(result, int):
        payload: dict[str, Any] = {"data": {"exit_code": result}}
        if result != 0:
            payload["status"] = "error"
            payload["error"] = f"exit_code={result}"
        return payload
    if is_dataclass(result) and not isinstance(result, type):
        return asdict(result)
    if isinstance(result, dict):
        return result

    data = getattr(result, "data", None)
    payload: dict[str, Any] = {"data": data if isinstance(data, dict) else {"value": str(result)}}
    for key in ("score", "tier", "flags", "findings", "error", "status"):
        value = getattr(result, key, None)
        if value is not None:
            payload[key] = value
    return payload


def tool_description(tool_cls: Any) -> str:
    """Best-effort description from a tool's metadata."""
    try:
        instance: Any = tool_cls() if inspect.isclass(tool_cls) else tool_cls
        meta = instance.meta()
    except Exception:
        return ""
    return str(getattr(meta, "description", "") or "")


__all__ = [
    "SCRIPT_ENTRYPOINTS",
    "TOOL_PACKAGES",
    "ScriptToolAdapter",
    "discover_tools",
    "invoke_script_module",
    "result_to_dict",
    "tool_description",
]
