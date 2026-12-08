# Feature Specification: MAGO-Kit P0 Foundation (Research-to-Implementation)

**Feature Branch**: `001-mago-kit-research-to-v1`  
**Created**: 2026-12-03  
**Status**: Draft  
**Input**: Operator request: “use o spec-kit para fazer todo planejamento e todas tarefas seguindo sdd e tdd”. Execute the P0 research-to-implementation roadmap from `research/extraction-backlog.md`, grounded in `research/` artifacts and the repository constitution.

## User Scenarios & Testing (mandatory)

### User Story 1 — Repository is runnable and dependency-safe (Priority: P1)

A contributor installs the project in a clean environment and can run tests/lint without
import-time failures from stale or undeclared dependencies. The broken `web_recon_pipeline`
no longer crashes on import/execute due to removed `spy_discovery`/`spy_runner`.

**Why this priority**: All other P0 work is blocked by broken imports and undocumented runtime
dependencies.

**Independent Test**: In a fresh virtualenv, run `pip install -e .` (and extras as defined), then
`python -m compileall src` and `pytest tests/unit -q`. The stale pipeline is either repaired with
explicit behavior or fails with a clear, documented error; no undeclared module is imported in
default paths.

**Acceptance Scenarios**:

1. **Given** a clean checkout, **When** tests run under the documented install, **Then** no import
   of `spy_discovery` or `spy_runner` occurs and the pipeline module does not raise
   `ModuleNotFoundError` for removed modules.
2. **Given** modules that use `dnspython`, `shodan`, `playwright`, `Pillow/imagehash`, cloud SDKs,
   or `python-whois`, **When** dependencies are declared or guarded behind optional extras, **Then**
   importing default modules does not require undeclared packages except documented extras with
   clear runtime errors.

---

### User Story 2 — Native DNS core consolidates existing usage (Priority: P1)

Developers use a single, tested DNS wrapper interface in `src/core/dns/` (or equivalent agreed
path) for common record lookups; existing `recon` DNS imports are migrated to it with no
behavioral regressions for covered cases.

**Why this priority**: DNS is used in multiple modules and currently depends on an undeclared
`dnspython` import.

**Independent Test**: Run DNS-focused unit tests with mocked resolver calls; verify existing
`email_services`, `dns_deep_core`, and `recon_core` DNS paths are routed through the new core
wrapper.

**Acceptance Scenarios**:

1. **Given** mocked dnspython resolver responses, **When** the new DNS core resolves supported
   record types, **Then** results are normalized and errors are typed/handled consistently.
2. **Given** the migrated modules, **When** tests run, **Then** no module performs a top-level
   undeclared `dns` import outside the documented dependency boundary.

---

### User Story 3 — IOC/type identification engine (Priority: P1)

Operators and internal tools can identify common indicators (IP, domain, URL, email, hashes,
JWT, common cloud keys) from text with confidence/ranking, exposed as a reusable module with
tests.

**Why this priority**: Foundation for intel enrichment and future detection pipelines; replaces
scattered regex work with a testable core.

**Independent Test**: Unit tests with curated true/false-positive fixtures pass; output schema is
documented and stable.

**Acceptance Scenarios**:

1. **Given** text containing mixed indicators, **When** the identifier runs, **Then** matches include
   type, value, span, and a confidence/ranking signal consistent with `pyWhat`-derived rules.
2. **Given** text with false-positive-prone patterns, **When** validators/ranking apply, **Then**
   low-confidence fragments are demoted or excluded per defined rules.

---

### User Story 4 — Domain permutation engine (Priority: P2)

Security workflows can generate deterministic typosquat/permutation candidates from a domain
using documented algorithms (bitsquat, homoglyph/IDN rules as specified, insertion/omission/
repetition/replacement, transposition, vowel swap, addition, dictionary/TLD variants where in
scope) with tests and limits.

**Why this priority**: High reuse for recon/typosquat without copying GPL code; `dnstwist` is
Apache-2.0 reference.

**Independent Test**: Algorithm unit tests produce expected output sets for fixed seeds/inputs;
punycode/IDN edge cases are tested.

**Acceptance Scenarios**:

1. **Given** a registered domain, **When** permutation generation runs with a selected algorithm
   set, **Then** output is deterministic and deduplicated.
2. **Given** oversized input, **When** generation exceeds configured limits, **Then** execution
   stops safely with a documented cap behavior.

---

### User Story 5 — Username enumeration v2 (Priority: P2)

The username hunt module uses a pinned, local manifest with defined status model, supports
`regexCheck`/headers where applicable, and avoids remote manifest fetch by default.

**Why this priority**: Improves reliability of `recon/enum/username_hunt*` using sherlock MIT
patterns.

**Independent Test**: Mocked HTTP tests cover found/not found/illegal/unknown; no network to
remote manifest URL in default tests.

**Acceptance Scenarios**:

1. **Given** a pinned manifest and mocked responses, **When** probing a username, **Then** status
   mapping matches the defined enum and tests assert each case.
2. **Given** default configuration, **When** enumeration runs, **Then** it does not download a
   remote manifest unless explicitly enabled.

---

### User Story 6 — JS endpoint/secret extraction improvement (Priority: P2)

JS/static text scanning extracts endpoints and secrets with context, source URL/file, and
deduplication, merging improvements from LinkFinder-style regex with existing `web/js_secrets`.

**Why this priority**: Reduces duplication and improves web recon signal quality.

**Independent Test**: Fixtures of minified JS return expected endpoints/secrets with context;
no JS execution occurs.

**Acceptance Scenarios**:

1. **Given** minified JS fixtures, **When** extraction runs, **Then** known endpoints are found and
   duplicates are removed.
2. **Given** a finding, **When** serialized, **Then** it includes source, location/context, and
   confidence/type fields consistent with project output schema.

---

### User Story 7 — Wayback parameter mining (Priority: P2)

A module fetches Wayback CDX data for a domain/scope, normalizes URLs, strips noise extensions
per policy, canonicalizes query params with placeholdering, and outputs structured records.

**Why this priority**: Enables param discovery for fuzzing/recon with small MIT implementation.

**Independent Test**: Mocked CDX responses tested for canonicalization, extension filtering, and
output shape.

**Acceptance Scenarios**:

1. **Given** mocked CDX lines, **When** processing completes, **Then** output lists deduplicated
   URLs with params and placeholder values per configuration.
2. **Given** out-of-scope or disallowed extensions, **When** filtering applies, **Then** they are
   excluded per documented policy.

---

### User Story 8 — Python AST SAST engine (Priority: P2)

A minimal AST-based scanner runs rules for high-risk patterns (e.g., `eval/exec`, unsafe
subprocess, dangerous deserialization, weak crypto usage where applicable, hardcoded secrets
patterns) with tests and machine-readable output via core formatters.

**Why this priority**: Gap in defense capabilities; Apache-2.0 reference (bandit) for design
only where appropriate.

**Independent Test**: Vulnerable/safe fixture files produce expected findings and empty results;
SARIF/JSON output validated by schema tests where present.

**Acceptance Scenarios**:

1. **Given** fixture files with known bad patterns, **When** the scanner runs, **Then** findings
   include rule id, file, line, severity/confidence.
2. **Given** clean fixtures, **When** the scanner runs, **Then** no false positives on the curated
   safe set.

---

### User Story 9 — HTTP/1.1 protocol engine (Priority: P3)

A native or adapted HTTP/1.1 protocol layer (h11-based or equivalent per constitution) supports
parsing/building requests/responses for core client evolution, with tests for framing and errors.

**Why this priority**: Larger effort; enables future replacement of mixed HTTP stacks.

**Independent Test**: Protocol unit tests cover Content-Length, chunked, keep-alive, 100-continue,
and malformed input handling without network I/O.

**Acceptance Scenarios**:

1. **Given** byte streams with valid HTTP/1.1 messages, **When** parsed by the protocol layer,
   **Then** events/messages match expected structure.
2. **Given** malformed framing, **When** parsed, **Then** errors are surfaced as typed protocol
   errors (no silent truncation).

---

### Edge Cases

- Network timeouts, partial responses, and DNS failures surface typed errors, not silent None.
- Duplicate indicators across sources are deduplicated deterministically in IOC output.
- Very large inputs (JS files, domain lists, CDX results) are capped or streamed with documented
  limits.
- Optional dependencies missing yield actionable error messages pointing to extras.
- Unicode/IDN domains handled consistently with documented normalization rules.
- Manifest/schema drift for username hunt fails safely with validation errors.

## Requirements (mandatory)

### Functional Requirements

- **FR-001**: System MUST remove or replace all imports of non-existent `spy_discovery`/`spy_runner`
  so default module imports succeed or fail with documented, intentional errors.
- **FR-002**: System MUST declare all non-stdlib runtime dependencies used by default import paths,
  OR move them behind optional extras with lazy imports and clear error messages.
- **FR-003**: System MUST provide a DNS core API (module path to be finalized in plan) used by
  migrated recon modules for supported lookups, backed by `dnspython` when available.
- **FR-004**: System MUST provide an IOC identifier API returning structured findings (type,
  value, span, confidence/ranking metadata) with unit tests for curated fixtures.
- **FR-005**: System MUST provide a domain permutation generator with deterministic output, tested
  algorithms, and configurable limits; must not copy GPL code.
- **FR-006**: System MUST update username enumeration to use a local pinned manifest by default,
  with defined status enum and mocked-response tests.
- **FR-007**: System MUST improve JS extraction to include endpoints/secrets with context,
  deduplication, and stable output fields.
- **FR-008**: System MUST implement Wayback CDX mining with URL normalization, noise filtering,
  param canonicalization, and mocked tests.
- **FR-009**: System MUST implement a minimal Python AST SAST scanner with at least three rule
  categories and machine-readable output hooks.
- **FR-010**: System MUST implement an HTTP/1.1 protocol layer per plan, with framing/error tests
  (no network required for protocol tests).
- **FR-011**: All new behavior MUST follow TDD: failing tests committed/recorded before
  implementation in task workflow.
- **FR-012**: Documentation in `research/`, `specs/`, and module docstrings MUST be updated for
  each completed story.
- **FR-013**: License compliance MUST be enforced per constitution: attribution for adapted
  permissive code, no GPL/AGPL/LGPL code in proprietary core.

### Key Entities (include if feature involves data)

- **DNSQueryResult**: normalized records, TTLs (if any), source, errors.
- **IOCMatch**: indicator type, raw value, normalized value, span, confidence, source/rule id.
- **DomainCandidate**: permutation string, algorithm name, base domain, risk hints.
- **UsernameProbeResult**: site id, url, status (claimed/not_found/illegal/error), evidence.
- **JSFinding**: kind (endpoint/secret), value, context, source file/url, line/offset if known.
- **WaybackParamRecord**: original url, normalized url, params map, source, timestamp (if present).
- **SASTFinding**: rule id, severity, confidence, file, line, message, snippet hash.
- **HTTPProtocolEvent/Message**: request/response/head/body events per h11-style model.

## Success Criteria (mandatory)

### Measurable Outcomes

- **SC-001**: Fresh environment install + `python -m compileall src` + `pytest tests/unit -q`
  succeed with no `ModuleNotFoundError` from stale/undeclared default imports.
- **SC-002**: P0-01 and P0-02 tasks in `research/extraction-backlog.md` are marked DONE with linked
  commits/tests.
- **SC-003**: At least one DNS module migration (email_services, dns_deep_core, or recon_core)
  uses the new DNS core and has mocked unit tests.
- **SC-004**: IOC identifier has >=15 fixture cases (true positives/negatives) passing.
- **SC-005**: Domain permutation tests cover >=10 algorithm cases plus IDN/punycode edge case(s).
- **SC-006**: Username hunt tests cover >=4 mocked status scenarios with no remote manifest fetch.
- **SC-007**: JS extraction tests cover >=5 minified JS fixtures with expected endpoints/secrets.
- **SC-008**: Wayback mining tests cover >=5 CDX fixtures including dedupe and filter cases.
- **SC-009**: SAST engine tests cover >=3 rule categories with >=2 fixtures each (bad/good).
- **SC-010**: HTTP protocol tests cover >=6 framing scenarios including malformed input.
- **SC-011**: `ruff check .` passes; coverage for touched P0 modules is reported and not decreased
  relative to baseline where measured.
- **SC-012**: Each completed story updates `specs/001-mago-kit-research-to-v1/tasks.md` status and
  relevant `research/` docs.

## Assumptions

- Existing code style, `pyproject.toml`, and `src/` layout remain the baseline.
- `research/` documents are authoritative inputs for licensing and source choices.
- The nine source-inspected repos in `research/source-analysis/implementations.md` are the primary
  references for adaptations.
- “Use spec-kit” means applying SDD artifacts (constitution, spec, plan, tasks) and SDD workflow
  discipline in this repository (templates mirrored conceptually from the cloned spec-kit).
- TDD means tests written first and verified to fail before implementation for each task group.
