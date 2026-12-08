# Implementation Plan: MAGO-Kit P0 Foundation (Research-to-Implementation)

**Branch**: `001-mago-kit-research-to-v1` | **Date**: 2026-12-03 | **Spec**: [spec.md](spec.md)  
**Input**: Feature specification from `specs/001-mago-kit-research-to-v1/spec.md`

## Summary

Execute the P0 research-to-implementation roadmap for mago-kit using SDD artifacts and strict
TDD. The plan stabilizes packaging/imports, then delivers core engines in small increments:
DNS consolidation, IOC identification, domain permutation, username enumeration v2, JS extraction
improvements, Wayback param mining, Python AST SAST, and an HTTP/1.1 protocol layer. All work
must follow the constitution: CLI-first, no agents/orchestration, native engines over wrappers,
permissive-license compliance, and observable structured output.

## Technical Context

**Language/Version**: Python >=3.11 (CI 3.11; local 3.14.3)  
**Primary Dependencies**: `aiohttp`, `requests`, `pyyaml` (declared); `dnspython` candidate for DNS
extra/core; `h11` candidate for HTTP protocol; stdlib `ast`, `re`, `urllib`, `json` for native
engines. Optional extras to be formalized: `socks`, `dns`, `browser`, `image`, `cloud`, `intel`.  
**Storage**: Filesystem (fixtures, manifests, research/spec docs, cache dirs); no DB.  
**Testing**: `pytest` + `pytest-cov` + `pytest-asyncio` + `pytest-timeout`; `ruff`; `python -m compileall src`.  
**Target Platform**: Linux/macOS CLI (CI ubuntu-latest).  
**Project Type**: Single Python package/CLI toolkit (`src/`, `tests/`).  
**Performance Goals**: Deterministic unit tests <30s per module suite; generators/parsers handle
typical OSINT inputs with configured caps; no unbounded memory growth on large fixtures.  
**Constraints**: No agents/TUI/LLM orchestration/bounty/report/gates; no GPL/AGPL/LGPL code copied
into proprietary core; no secrets/PII in repo; OPSEC defaults preserved; no empty dirs.  
**Scale/Scope**: P0 backlog items P0-01..P0-10 from `research/extraction-backlog.md`; 9 user
stories in spec; ~10-15 new/updated modules and corresponding test files.

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Gate | Status | Notes |
|---|---|---|
| I. CLI-First, Library-Backed | PASS | All engines exposed as importable modules; CLI/ToolBase adapters only |
| II. Test-First (NON-NEGOTIABLE) | PASS | Every task group has Red→Green→Refactor; characterization tests before migration |
| III. Native Engines, Explicit Wrappers | PASS | Wrappers remain labeled; P0 targets native/adapted permissive engines |
| IV. Security, OPSEC, Legal Hygiene | PASS | License matrix checked; no GPL copy; OPSEC defaults preserved; no secrets |
| V. Observable, Minimal, Incremental | PASS | Structured output/logging; no empty scaffolding; small increments |

**Post-design re-check**: required after `data-model.md`, `contracts/`, and tasks are finalized.
No violations identified; no Complexity Tracking exceptions required.

## Project Structure

### Documentation (this feature)

```text
specs/001-mago-kit-research-to-v1/
├── plan.md              # This file
├── research.md          # Phase 0 decisions and source mapping
├── data-model.md        # Phase 1 entities/schemas
├── quickstart.md        # Phase 1 dev/test workflow
├── contracts/           # Phase 1 CLI/module contracts
│   ├── dns-core.md
│   ├── ioc-identifier.md
│   ├── domain-permutations.md
│   ├── username-hunt.md
│   ├── js-extraction.md
│   ├── wayback-params.md
│   ├── python-sast.md
│   └── http-protocol.md
├── checklists/
│   └── requirements.md  # Spec quality checklist
└── tasks.md             # Phase 2 TDD task breakdown
```

### Source Code (repository root)

```text
src/
├── core/
│   ├── dns/                    # P0-03 (created only when implemented)
│   └── http/                   # P0-04 (created only when implemented)
├── defense/
│   └── sast/                   # P0-10
├── intel/
│   └── ioc/                    # P0-05
├── recon/
│   ├── domain/                 # P0-06
│   ├── enum/                   # P0-07 (existing, extend)
│   └── url/                    # P0-09
└── web/
    ├── fuzzing/web_recon_pipeline.py  # P0-01 fix
    └── js/ or web/js_secrets.py       # P0-08

tests/
├── unit/
│   ├── test_web_recon_pipeline.py      # P0-01
│   ├── test_dns_core.py                # P0-03
│   ├── test_ioc_identifier.py          # P0-05
│   ├── test_domain_permutations.py     # P0-06
│   ├── test_username_hunt_v2.py        # P0-07
│   ├── test_js_extraction.py           # P0-08
│   ├── test_wayback_params.py          # P0-09
│   ├── test_python_sast.py             # P0-10
│   └── test_http_protocol.py           # P0-04
└── fixtures/                           # only if needed; prefer inline/small fixtures
```

**Structure Decision**: Single-project layout. Extend existing domain packages; add new
subpackages only when the first implementation task lands. Tests remain under `tests/unit/` to
match current CI.

## Phase 0 — Research Decisions

See [research.md](research.md). Key decisions:
- Use spec-kit templates as SDD artifact format; do not install `.specify/` runtime workflows.
- DNS: depend on `dnspython` (ISC) behind `core.dns` wrapper; migrate top-level `dns.resolver`
  imports.
- HTTP protocol: use `h11` (MIT) as dependency or minimal adaptation; protocol tests no network.
- IOC: reimplement small curated identifier inspired by pyWhat (MIT), not full corpus copy.
- Domain permutations: reimplement dnstwist algorithms (Apache-2.0) as pure deterministic functions.
- Username hunt: local pinned manifest, sherlock-inspired schema/status, no remote fetch default.
- JS extraction: merge LinkFinder regex/context ideas (MIT) into existing `js_secrets`.
- Wayback: ParamSpider-inspired CDX mining (MIT), native requests/http_client.
- SAST: bandit-inspired AST visitor/rules (Apache-2.0), minimal plugin registry, no stevedore.

## Phase 1 — Design & Contracts

- **data-model.md**: entities for DNS results, IOC matches, domain candidates, username probes,
  JS findings, Wayback records, SAST findings, HTTP events.
- **contracts/**: module/CLI contracts per P0 engine, including inputs, outputs, errors, limits.
- **quickstart.md**: local dev setup, TDD loop commands, verification checklist.
- **Agent context update**: not applicable (no spec-kit agent scripts installed); record decision
  in research.md.

## Phase 2 — Task Planning Approach

`tasks.md` will be generated from user stories and contracts. Rules:
- Group by user story (US1..US9), each independently testable.
- Every story starts with Red tests; implementation tasks follow.
- `[P]` only for different files with no dependency.
- Include exact file paths and verification commands.
- Keep P0-01/P0-02 as foundational blockers (US1).

## Complexity Tracking

No constitution violations requiring justification.
