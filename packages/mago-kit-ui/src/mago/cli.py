"""Command-line interface for MAGO-KIT."""

from __future__ import annotations

import argparse
import inspect
from typing import Any

from core.output import emit_result
from mago.registry import discover_tools, result_to_dict, tool_description


def cmd_list(_: argparse.Namespace) -> int:
    tools = discover_tools()
    for name in sorted(tools):
        print(f"{name}\t{tool_description(tools[name])}")
    return 0


def _run_tool(tool_cls: Any, target: str, flags: list[str]) -> dict[str, Any]:
    # ``discover_tools`` returns classes for ToolBase tools and ready-made
    # adapter instances for script-style modules; only classes get instantiated.
    instance: Any = tool_cls() if inspect.isclass(tool_cls) else tool_cls
    result = instance.execute(target, flags)
    return result_to_dict(result)


def cmd_run(args: argparse.Namespace) -> int:
    target = args.target or ""
    tool_name = args.tool
    tools = discover_tools()
    tool_cls = tools.get(tool_name)

    if tool_cls is None:
        emit_result("mago-cli", target, {}, status="error", error=f"unknown tool: {tool_name}")
        return 2

    try:
        payload = _run_tool(tool_cls, target, list(args.flags or []))
    except SystemExit as exc:
        emit_result(tool_name, target, {}, status="error", error=f"SystemExit: {exc.code}")
        return 1
    except Exception as exc:
        emit_result(tool_name, target, {}, status="error", error=f"{type(exc).__name__}: {exc}")
        return 1

    emit_result(
        tool_name,
        target,
        payload.get("data", payload),
        status=str(payload.get("status", "ok") or "ok"),
        score=int(payload.get("score", 0) or 0),
        tier=payload.get("tier"),
        flags=list(payload.get("flags", []) or []),
        findings=payload.get("findings"),
        error=payload.get("error"),
    )
    return 0


def build_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(prog="mago-kit", description="MAGO-KIT security CLI")
    subparsers = parser.add_subparsers(dest="command", required=True)

    list_parser = subparsers.add_parser("list", help="List available tools")
    list_parser.set_defaults(func=cmd_list)

    run_parser = subparsers.add_parser("run", help="Run a tool")
    run_parser.add_argument("tool")
    run_parser.add_argument("target")
    run_parser.add_argument("flags", nargs="*", default=[])
    run_parser.set_defaults(func=cmd_run)

    return parser


def main(argv: list[str] | None = None) -> int:
    parser = build_parser()
    args, unknown = parser.parse_known_args(argv)
    if args.command == "run" and unknown:
        # ``run`` forwards every trailing token (including ``--flag=value``)
        # to the tool instead of rejecting it as an unknown CLI option.
        args.flags.extend(unknown)
    return int(args.func(args))


if __name__ == "__main__":
    raise SystemExit(main())
