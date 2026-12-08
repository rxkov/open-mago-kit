# Phase 0 Research: MAGO-Kit P0 Foundation

**Date**: 2026-12-03  
**Input**: `research/` artifacts, cloned `github/spec-kit` templates (MIT, commit `main` shallow clone outside repo), current codebase audit.

## Decisions

### D1 — Apply spec-kit as SDD/TDD discipline, not runtime tooling
- **Decision**: Mirror spec-kit artifact structure (`constitution`, `spec`, `plan`, `tasks`,
  contracts/checklists) in `specs/001-mago-kit-research-to-v1/`; do not install `.specify/`,
  agent workflows, or spec-kit CLI runtime into mago-kit.
- **Rationale**: Operator requested spec-kit SDD/TDD planning. The repo previously removed
  `.specify/`; constitution forbids agent/LLM orchestration scope creep.
- **Alternatives considered**: Full `specify init` (rejected: adds workflow/runtime files and
  conflicts with prior decision); ad-hoc markdown (rejected: weaker traceability).

### D2 — Stabilize packaging before feature extraction
- **Decision**: P0-01/P0-02 first. Fix stale `web_recon_pipeline` imports and formalize
  dependencies/extras/lazy imports.
- **Rationale**: Broken imports and undeclared deps block clean test/install and mask regressions.
- **Alternatives considered**: Build new engines first (rejected: unstable baseline).

### D3 — DNS core backed by dnspython
- **Decision**: Use `dnspython` (ISC LICENSE, GitHub NOASSERTION mismatch recorded) as DNS engine,
  wrapped behind `core.dns` interface. Migrate `recon/email_services.py`,
  `recon/dns/dns_deep_core.py`, `recon/recon_core.py` from top-level undeclared imports.
- **Rationale**: dnspython already partially used; robust resolver/message/DNSSEC support.
- **Alternatives considered**: raw socket DNS (rejected: high bug/risk); keep ad-hoc imports
  (rejected: undeclared dep and duplication).

### D4 — HTTP protocol via h11
- **Decision**: Introduce `core.http` protocol layer based on `h11` (MIT). Start with sans-IO
  parsing/building and protocol tests; integrate into client incrementally.
- **Rationale**: h11 is small, MIT, sans-IO, well-tested; fits native protocol-engine goal.
- **Alternatives considered**: implement HTTP/1.1 parser from scratch (rejected for P0 risk);
  depend only on requests internals (rejected: opaque).

### D5 — IOC identifier inspired by pyWhat
- **Decision**: Reimplement a small curated IOC identifier (MIT inspiration) with regexes,
  validators, rarity/confidence, and fragment demotion. Do not copy full pyWhat data/runtime.
- **Rationale**: pyWhat has useful ranking model; mago-kit needs stable, small, dependency-light
  core with deterministic tests.
- **Alternatives considered**: vendor pyWhat wholesale (rejected: click/rich coupling, large
  corpus/noise); ad-hoc regexes in modules (rejected: duplication).

### D6 — Domain permutations inspired by dnstwist
- **Decision**: Reimplement deterministic permutation algorithms from dnstwist (Apache-2.0) as pure
  functions. Keep enrichment (WHOIS/GeoIP/pHash/browser) out of P0 core.
- **Rationale**: Apache-2.0 allows adaptation with attribution; pure generation is high value and
  easy to test.
- **Alternatives considered**: shell out to dnstwist (rejected: wrapper, deps); copy full script
  (rejected: large, heavy optional deps).

### D7 — Username hunt v2 inspired by sherlock
- **Decision**: Local pinned manifest/schema, status enum, regexCheck/headers/error typing, bounded
  concurrency, no remote manifest fetch by default.
- **Rationale**: Sherlock MIT provides proven manifest model; remote fetch is supply-chain/noise risk.
- **Alternatives considered**: live remote manifest default (rejected); keep tiny hardcoded list
  (rejected: low coverage).

### D8 — JS extraction merges LinkFinder patterns
- **Decision**: Extend existing `web/js_secrets.py` (or create `web/js/`) with LinkFinder-style
  endpoint regex/context extraction, dedupe, and normalized findings. No JS execution.
- **Rationale**: Existing module already scans secrets; endpoint extraction complements it.
- **Alternatives considered**: depend on LinkFinder CLI (rejected: stale, wrapper); regex only
  without context (rejected: poor analyst value).

### D9 — Wayback param mining inspired by ParamSpider
- **Decision**: Native Wayback CDX fetcher with URL canonicalization, extension filtering, param
  placeholdering, scope checks, structured output.
- **Rationale**: Small MIT reference; easy to implement natively with requests/http_client.
- **Alternatives considered**: keep ParamSpider as subprocess (rejected: wrapper/behavior drift).

### D10 — Python SAST inspired by bandit
- **Decision**: Minimal AST visitor + rule registry + findings model, output via core formatters/
  SARIF hooks. No stevedore; small curated rule set first.
- **Rationale**: Bandit proves Python AST rule model; Apache-2.0 allows adaptation with attribution.
- **Alternatives considered**: full bandit dependency/integration (possible later; P0 keeps core
  small and owned).

## Source Mapping

| P0 | Primary source | License | Use mode | Notes |
|---|---|---|---|---|
| P0-01/02 | mago-kit current code | Proprietary | native fix | remove stale imports, declare extras |
| P0-03 | rthalley/dnspython | ISC | LIBRARY/ADAPTABLE | wrapper API; verify license mismatch |
| P0-04 | python-hyper/h11 | MIT | ADAPTABLE/LIBRARY | protocol core |
| P0-05 | bee-san/pyWhat | MIT | ADAPTABLE | curated subset, attribution |
| P0-06 | elceef/dnstwist | Apache-2.0 | ADAPTABLE | pure algorithm port, attribution |
| P0-07 | sherlock-project/sherlock | MIT | ADAPTABLE | manifest/status model, pin data |
| P0-08 | GerbenJavado/LinkFinder | MIT | ADAPTABLE | regex+context; stale upstream |
| P0-09 | devanshbatham/ParamSpider | MIT | ADAPTABLE | CDX mining/canonicalization |
| P0-10 | PyCQA/bandit | Apache-2.0 | ADAPTABLE | AST visitor/rule model, attribution |

## Open Risks

- **dnspython license metadata mismatch**: GitHub NOASSERTION, LICENSE file ISC — record in
  THIRD_PARTY_NOTICES when adapting/copying.
- **Optional dependency sprawl**: cloud/browser/image SDKs can bloat env; enforce extras.
- **False positives**: IOC/SAST/JS extraction need fixture-driven precision.
- **OPSEC regressions**: new HTTP/DNS code must not bypass Tor/proxy policy.
- **Scope creep**: no orchestrator/agent/TUI; keep modules CLI-callable and small.

## Validation Commands (baseline)

```bash
python3 -m compileall src
ruff check .
python -m pytest tests/unit -q
python -m pytest tests/unit --cov=src --cov-report=term-missing
```

## Baseline (2026-12-03, pre-US1)

- `python3 -m pytest tests/unit -q`: 76 passed.
- `ruff check . --fix`: 47 fixed, 44 remaining (pre-existing outside US1 scope).
- `python3 -m compileall src -q`: clean.
- TDD RED confirmed: `test_web_recon_pipeline.py` failed with `ModuleNotFoundError/AssertionError` for removed `spy_discovery`; `test_dependency_hygiene.py` failed for top-level optional/removed imports.

## US1 Notes

- Replaced dynamic `spy_discovery`/`spy_runner` pipeline with explicit phase registry in `src/web/fuzzing/web_recon_pipeline.py`.
- Added optional-dependency guards/actionable install hints in shodan/whois/screenshot/phash/cloud paths.
- Declared extras in `pyproject.toml`: `dns,browser,image,intel,whois,cloud,all` (keeps default core small).
- Kept `spy_logs` directory name for backward compatibility; updated user-facing wording in `core/consts.py`.


## Implementation Results

- P0-01/P0-02: `web_recon_pipeline` now uses explicit phase registry; optional deps guarded/lazy with actionable install hints; extras declared in `pyproject.toml`.
- P0-03: `src/core/dns/` added (dnspython wrapper, normalized errors/records); migrated `recon/email_services.py`, `recon/dns/dns_deep_core.py`, `recon/recon_core.py`.
- P0-04: `src/core/http/` added with minimal sans-IO HTTP/1.1 parser and typed protocol errors.
- P0-05: `src/intel/ioc/` added with curated IOC rules, fragment demotion, confidence/ranking.
- P0-06: `src/recon/domain/` added with deterministic permutation algorithms and limit/IDN handling.
- P0-07: `username_hunt_core` refactored to local manifest default, status normalization, v2 list contract; CLI adapted for legacy output.
- P0-08: `web/js_secrets.py` extended with `extract()` API, endpoint context capture, and dedupe.
- P0-09: `src/recon/url/` added with Wayback CDX mining, normalization, extension filtering, scope/limit.
- P0-10: `src/defense/sast/` added with AST rules (eval/exec, subprocess shell=True, unsafe yaml/pickle), report/schema.

## Verification

- `python3 -m compileall src -q`: pass
- `python3 -m pytest tests/unit -q`: pass (including new P0 tests)
- `ruff check .` still reports pre-existing baseline lint debt outside this P0 scope; no new lint run with --fix on untouched legacy files was applied beyond dependency hygiene fixes needed for syntax/import correctness.
