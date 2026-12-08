# MAGO-KIT

Modular Python CLI security toolkit for reconnaissance, OSINT, web security analysis, and research workflows.

## Principles

- CLI-first, scriptable, JSON output.
- Native Python implementations where practical.
- Modular tools under `src/` with shared core utilities.
- TDD/SDD-oriented changes: specs in `specs/`, tests in `tests/`.

## Install

```bash
uv sync --extra dev
# optional extras
uv sync --extra dev --extra dns --extra whois --extra browser --extra image --extra intel --extra cloud
```

## CLI

```bash
uv run mago-kit --help
uv run mago-kit list
uv run mago-kit run web_probe https://example.com
uv run mago-kit run js_secrets https://example.com/app.js
```

Console scripts (after install): `mago-kit`, `mago`.

## Output

Tools emit structured output; CLI wraps tool execution with `RESULT_JSON` envelope.

## Development

```bash
uv run pytest -q
uv run ruff check .
uv run python -m compileall src -q
```

## Layout

- `src/core/` - shared base, errors, http/dns, output
- `src/recon/`, `src/osint/`, `src/web/`, `src/net/`, `src/cloud/`, `src/defense/`, `src/intel/` - domain modules
- `src/mago/` - CLI
- `specs/` - SDD artifacts
- `research/` - repository/source analysis and backlog
- `tests/` - unit tests

## Legal/Safety

Use only on systems and targets you are authorized to test. Prefer non-destructive checks and controlled lab validation.
