# mago-kit Constitution

## Core Principles

### I. CLI-First, Library-Backed
Every capability MUST be implemented as importable Python code with a thin CLI/ToolBase adapter.
Core logic MUST NOT depend on TUI, agents, LLM orchestration, bounty/report workflows, or
interactive gates. CLI output MUST be structured (JSON envelope) and scriptable.

### II. Test-First (NON-NEGOTIABLE)
TDD is mandatory for all implementation work: write a failing test (Red), implement minimum code
to pass (Green), then refactor (Refactor). No behavior change or extraction lands without tests.
Characterization tests are required before porting/refactoring existing behavior. Coverage must not
decrease on touched modules; new P0 modules target >=80% branch coverage.

### III. Native Engines, Explicit Wrappers
Prefer native Python engines for core capabilities (HTTP, DNS, parsing, normalization, scoring).
External binaries/services MAY be used only behind explicit adapter modules labeled WRAPPER.
A wrapper MUST NOT be documented or counted as a native implementation. Subprocess dependencies
MUST be availability-checked and documented.

### IV. Security, OPSEC, and Legal Hygiene
All work is for authorized security research/defensive engineering only. No exploit payloads,
credentials, target data, or secrets in repo. Network modules MUST respect OPSEC defaults
(Tor/proxy controls where applicable) and never silently bypass them. License policy: permissive
(MIT/BSD/Apache/ISC/MPL/CC0/Unlicense) adaptable with attribution; GPL/AGPL/LGPL reference-only
by default; NOASSERTION/no license treated as all-rights-reserved until verified.

### V. Observable, Minimal, Incremental
Modules MUST emit structured logs/findings/errors through core utilities. No empty directories or
placeholder modules. No premature abstraction. Each change should be a small, verifiable increment
with docs updated in the same change. Prefer stdlib and existing declared deps; new deps require
justification, license check, and lockfile update.

## Technical Constraints

- **Language:** Python >=3.11; CI baseline 3.11; local dev may use 3.14.x.
- **Layout:** `src/` package root, `pythonpath=["src"]`; top-level domain imports (`from core...`).
- **Runtime deps:** keep core small; optional capabilities behind extras and lazy imports.
- **Packaging:** every default import path must be installable from declared deps; `uv.lock` kept current.
- **Style/lint:** `ruff check .` clean; line length 100; no unused imports/vars.
- **Docs:** research/spec decisions recorded in `research/` and `specs/`; module behavior documented.

## Development Workflow & Quality Gates

1. **Specify**: write/update spec with user stories, acceptance criteria, edge cases.
2. **Plan**: record technical context, constitution check, structure, risks.
3. **Task**: break into TDD tasks with file paths and dependencies; mark `[P]` only when safe.
4. **Red**: add failing tests; run targeted pytest and confirm failure for the expected reason.
5. **Green**: implement minimal code; pass targeted tests.
6. **Refactor**: clean up while keeping tests green.
7. **Verify**: `ruff check .`, targeted pytest, `python -m pytest tests/unit -q` (or affected suite),
   coverage for touched modules, and `python -m compileall src` when structure changes.
8. **Document**: update spec/task status, research notes, and changelog/relevant docs.

Review gates reject changes that: lack tests, add undeclared deps, copy incompatible licenses,
add empty scaffolding, introduce agent/orchestration scope creep, or reduce OPSEC safety.

## Governance

This constitution supersedes ad-hoc practices for mago-kit planning and implementation. Amendments
require updating this file, noting rationale, and identifying affected specs/tasks. Every PR/task
must pass the Constitution Check in the implementation plan.

**Version**: 1.0.0 | **Ratified**: 2026-12-03 | **Last Amended**: 2026-12-03
