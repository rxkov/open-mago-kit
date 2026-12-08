# Tasks: MAGO-Kit P0 Foundation (Research-to-Implementation)

**Input**: Design documents from `/specs/001-mago-kit-research-to-v1/`  
**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/

**Tests**: REQUIRED. TDD is mandatory (Constitution II, FR-011). For every story: write failing
tests first, verify red, implement green, refactor.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: User story label (`US1`..`US9`)
- Every task includes exact file path(s)

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Establish SDD/TDD baseline and tracking.

- [x] T001 Create SDD artifact tree in `specs/001-mago-kit-research-to-v1/` and verify required files exist
- [x] T002 [P] Add TDD verification commands to `specs/001-mago-kit-research-to-v1/quickstart.md` and keep aligned with `pyproject.toml`
- [x] T003 [P] Create test helper/fixture conventions doc section in `tests/README.md` (only if needed; otherwise record N/A in `specs/001-mago-kit-research-to-v1/research.md`)
- [x] T004 Record baseline metrics (tests, coverage, lint) in `specs/001-mago-kit-research-to-v1/research.md`

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Repo-stable baseline before P0 engine extraction.

**⚠️ CRITICAL**: Complete before US2-US9 implementation.

- [x] T005 Audit undeclared imports and subprocess wrappers; update `research/dependencies/dependency-map.md` with guarded/unguarded status
- [x] T006 [P] Define optional extras policy in `pyproject.toml` (draft: dns/browser/image/cloud/intel/whois) without adding unused deps
- [x] T007 [P] Add dependency/import smoke test scaffold in `tests/unit/test_dependency_hygiene.py`
- [x] T008 Create attribution/third-party notice policy note in `research/licenses/license-matrix.md` for upcoming permissive adaptations

**Checkpoint**: Baseline known, dependency policy drafted, test scaffolds ready.

---

## Phase 3: User Story 1 - Repository is runnable and dependency-safe (Priority: P1) 🎯 MVP

**Goal**: No stale `spy_*` imports; default import/install path is honest and testable.

**Independent Test**: `python -m compileall src && pytest tests/unit/test_web_recon_pipeline.py tests/unit/test_dependency_hygiene.py -q`

### Tests for User Story 1 (RED first) ⚠️

- [x] T009 [P] [US1] Write failing import/execute tests for `web.fuzzing.web_recon_pipeline` in `tests/unit/test_web_recon_pipeline.py`
- [x] T010 [P] [US1] Write failing dependency hygiene tests for undeclared optional imports in `tests/unit/test_dependency_hygiene.py`

### Implementation for User Story 1

- [x] T011 [US1] Fix stale imports in `src/web/fuzzing/web_recon_pipeline.py` by replacing `spy_discovery/spy_runner` with explicit phase registry or documented safe behavior
- [x] T012 [US1] Add lazy import guards and actionable error messages for optional deps in `src/net/shodan_logic.py`, `src/osint/screenshot_capture_core.py`, `src/web/phash_compare.py`, `src/recon/whois_core.py`, `src/cloud/cloud_recon_logic.py`
- [x] T013 [US1] Declare/extra-gate dependencies in `pyproject.toml` and update `uv.lock` (if used) for P0-02 scope
- [x] T014 [US1] Update stale naming/docstrings (`spy tools`, `spy_logs` references where appropriate) in `src/core/consts.py` and `src/core/utils/tool_logging.py` with compatibility notes
- [x] T015 [US1] Update docs: `research/extraction-backlog.md` (P0-01/P0-02 status), `research/dependencies/dependency-map.md`, `specs/001-mago-kit-research-to-v1/tasks.md`

**Checkpoint**: Clean install/import baseline passes targeted tests.

---

## Phase 4: User Story 2 - Native DNS core consolidates existing usage (Priority: P1)

**Goal**: Tested `core.dns` wrapper; migrated recon modules use it.

**Independent Test**: `pytest tests/unit/test_dns_core.py -q`

### Tests for User Story 2 (RED first) ⚠️

- [x] T016 [P] [US2] Write failing DNS core unit tests (A/AAAA/CNAME/MX/TXT, NXDOMAIN/timeout/noanswer normalization) in `tests/unit/test_dns_core.py`
- [x] T017 [P] [US2] Write failing characterization tests for current DNS call sites in `tests/unit/test_recon_dns_migration.py`

### Implementation for User Story 2

- [x] T018 [US2] Implement DNS wrapper package in `src/core/dns/__init__.py`, `src/core/dns/resolver.py`, `src/core/dns/models.py` (create only these files needed)
- [x] T019 [US2] Migrate `src/recon/email_services.py` to `core.dns` with lazy/declared dependency handling
- [x] T020 [US2] Migrate `src/recon/dns/dns_deep_core.py` and `src/recon/recon_core.py` to `core.dns`
- [x] T021 [US2] Add DNS error mapping and structured logging in `src/core/dns/errors.py` (if needed) and update `research/architecture.md`

**Checkpoint**: DNS lookups normalized through one interface; no undeclared top-level `dns` imports in migrated files.

---

## Phase 5: User Story 3 - IOC/type identification engine (Priority: P1)

**Goal**: Curated IOC identifier with ranking/confidence and fixtures.

**Independent Test**: `pytest tests/unit/test_ioc_identifier.py tests/unit/test_ioc_identifier_schema.py -q`

### Tests for User Story 3 (RED first) ⚠️

- [x] T022 [P] [US3] Create failing IOC fixture tests (>=15 cases: positive/negative/fragment/mixed) in `tests/unit/test_ioc_identifier.py`
- [x] T023 [P] [US3] Add failing schema/output tests for IOCMatch/IOCScanResult in `tests/unit/test_ioc_identifier_schema.py`

### Implementation for User Story 3

- [x] T024 [US3] Implement IOC models and scanner in `src/intel/ioc/models.py` and `src/intel/ioc/identifier.py`
- [x] T025 [US3] Implement regex rules, validators, and rarity/fragment ranking in `src/intel/ioc/rules.py` and `src/intel/ioc/ranking.py`
- [x] T026 [US3] Add optional CLI/ToolBase adapter in `src/intel/ioc/__init__.py` or `src/intel/ioc/ioc_scan.py` following core output envelope
- [x] T027 [US3] Document attribution and rule provenance in `research/licenses/license-matrix.md` and `research/source-analysis/implementations.md`

**Checkpoint**: IOC scanner passes fixtures with deterministic ranking.

---

## Phase 6: User Story 4 - Domain permutation engine (Priority: P2)

**Goal**: Deterministic, tested permutation generation.

**Independent Test**: `pytest tests/unit/test_domain_permutations.py tests/unit/test_domain_permutations_edges.py -q`

### Tests for User Story 4 (RED first) ⚠️

- [x] T028 [P] [US4] Write failing tests for >=10 permutation algorithms in `tests/unit/test_domain_permutations.py`
- [x] T029 [P] [US4] Write failing IDN/punycode, dedupe, and limit tests in `tests/unit/test_domain_permutations_edges.py`

### Implementation for User Story 4

- [x] T030 [US4] Implement candidate model and generator in `src/recon/domain/models.py` and `src/recon/domain/permutations.py`
- [x] T031 [US4] Implement algorithm functions (bitsquat/homoglyph/insertion/omission/repetition/replacement/transposition/vowel_swap/addition/subdomain/hyphenation) in `src/recon/domain/_algorithms.py`
- [x] T032 [US4] Wire optional integration point in `src/web/typosquat/supply_chain_audit_typosquat.py` (non-breaking, tested)
- [x] T033 [US4] Add attribution note for dnstwist-inspired algorithms in `research/licenses/license-matrix.md`

**Checkpoint**: Deterministic permutation output, caps enforced.

---

## Phase 7: User Story 5 - Username enumeration v2 (Priority: P2)

**Goal**: Pinned manifest, status enum, mocked tests, no remote fetch default.

**Independent Test**: `pytest tests/unit/test_username_hunt_v2.py tests/unit/test_username_manifest.py -q`

### Tests for User Story 5 (RED first) ⚠️

- [x] T034 [P] [US5] Write failing mocked status tests (claimed/available/illegal/error) in `tests/unit/test_username_hunt_v2.py`
- [x] T035 [P] [US5] Write failing manifest validation/no-remote-fetch-default tests in `tests/unit/test_username_manifest.py`

### Implementation for User Story 5

- [x] T036 [US5] Add manifest schema/model and local pinned manifest loader in `src/recon/enum/username_manifest.py` and `src/recon/enum/data/username_sites.json` (only if data file justified; keep small)
- [x] T037 [US5] Refactor `src/recon/enum/username_hunt_core.py` to use status enum, regexCheck, headers, bounded concurrency
- [x] T038 [US5] Update CLI/ToolBase wrapper in `src/recon/enum/username_hunt.py` preserving output compatibility
- [x] T039 [US5] Document supply-chain/data pinning decision in `specs/001-mago-kit-research-to-v1/research.md`

**Checkpoint**: Username hunt deterministic under mocks, no default remote manifest dependency.

---

## Phase 8: User Story 6 - JS endpoint/secret extraction improvement (Priority: P2)

**Goal**: Better static JS extraction with context and dedupe.

**Independent Test**: `pytest tests/unit/test_js_extraction.py tests/unit/test_js_secrets.py -q`

### Tests for User Story 6 (RED first) ⚠️

- [x] T040 [P] [US6] Write failing fixture tests for endpoint extraction/context (>=5 fixtures) in `tests/unit/test_js_extraction.py`
- [x] T041 [P] [US6] Write failing dedupe/secret regression tests in `tests/unit/test_js_secrets_regression.py`

### Implementation for User Story 6

- [x] T042 [US6] Add extraction model/helpers in `src/web/js/models.py` and `src/web/js/extract.py` (or minimal extension in `src/web/js_secrets.py` if smaller)
- [x] T043 [US6] Implement LinkFinder-inspired endpoint regex/context capture in `src/web/js/endpoints.py`
- [x] T044 [US6] Integrate with existing secret scanning and output schema in `src/web/js_secrets.py`
- [x] T045 [US6] Update `research/capability-matrix.md` JS extraction row with implemented status

**Checkpoint**: JS findings include endpoints+secrets, context, dedupe.

---

## Phase 9: User Story 7 - Wayback parameter mining (Priority: P2)

**Goal**: Native Wayback CDX mining with normalization and filtering.

**Independent Test**: `pytest tests/unit/test_wayback_params.py tests/unit/test_wayback_params_edges.py -q`

### Tests for User Story 7 (RED first) ⚠️

- [x] T046 [P] [US7] Write failing CDX parsing/normalization tests (>=5 fixtures) in `tests/unit/test_wayback_params.py`
- [x] T047 [P] [US7] Write failing scope/limit/extension-filter tests in `tests/unit/test_wayback_params_edges.py`

### Implementation for User Story 7

- [x] T048 [US7] Implement models and URL normalization in `src/recon/url/models.py` and `src/recon/url/normalize.py`
- [x] T049 [US7] Implement Wayback CDX miner with injectable fetcher in `src/recon/url/wayback_params.py`
- [x] T050 [US7] Add CLI/ToolBase adapter in `src/recon/url/__init__.py` or `src/recon/url/wayback_cli.py`
- [x] T051 [US7] Update `research/extraction-backlog.md` and `research/capability-matrix.md` for P0-09

**Checkpoint**: Deterministic param mining from mocked CDX.

---

## Phase 10: User Story 8 - Python AST SAST engine (Priority: P2)

**Goal**: Minimal AST SAST with rule registry and machine-readable findings.

**Independent Test**: `pytest tests/unit/test_python_sast.py tests/unit/test_python_sast_report.py -q`

### Tests for User Story 8 (RED first) ⚠️

- [x] T052 [P] [US8] Write failing rule tests for eval/exec, subprocess shell, unsafe deserialization in `tests/unit/test_python_sast.py`
- [x] T053 [P] [US8] Write failing syntax-error/report schema tests in `tests/unit/test_python_sast_report.py`

### Implementation for User Story 8

- [x] T054 [US8] Implement SAST models/report in `src/defense/sast/models.py` and `src/defense/sast/report.py`
- [x] T055 [US8] Implement AST visitor/rule registry in `src/defense/sast/visitor.py` and `src/defense/sast/rules.py`
- [x] T056 [US8] Implement scanner entrypoints and CLI adapter in `src/defense/sast/scanner.py` and `src/defense/sast/__init__.py`
- [x] T057 [US8] Add SARIF/JSON output hook integration in `src/core/formatters.py` (only if needed) and tests

**Checkpoint**: SAST flags curated bad fixtures, no crash on syntax errors.

---

## Phase 11: User Story 9 - HTTP/1.1 protocol engine (Priority: P3)

**Goal**: Sans-IO HTTP/1.1 protocol layer with framing tests.

**Independent Test**: `pytest tests/unit/test_http_protocol.py tests/unit/test_http_protocol_errors.py -q`

### Tests for User Story 9 (RED first) ⚠️

- [x] T058 [P] [US9] Write failing protocol framing tests (content-length/chunked/keep-alive) in `tests/unit/test_http_protocol.py`
- [x] T059 [P] [US9] Write failing malformed/incomplete framing tests in `tests/unit/test_http_protocol_errors.py`

### Implementation for User Story 9

- [x] T060 [US9] Implement protocol models/errors in `src/core/http/models.py` and `src/core/http/errors.py`
- [x] T061 [US9] Implement connection/parser/writer wrapper over h11 in `src/core/http/protocol.py`
- [x] T062 [US9] Add integration seam for `src/core/http_client.py` (non-breaking, feature-flagged or adapter-only) with tests in `tests/unit/test_http_client_protocol_seam.py`
- [x] T063 [US9] Document h11 attribution/license and usage in `research/licenses/license-matrix.md`

**Checkpoint**: Protocol tests pass with no network I/O.

---

## Phase 12: Polish & Cross-Cutting Concerns

**Purpose**: Consolidate docs, quality, and backlog status.

- [x] T064 [P] Update `research/extraction-backlog.md` statuses/notes for completed P0 items
- [x] T065 [P] Update `research/capability-matrix.md` maturity/status for implemented capabilities
- [x] T066 [P] Update `research/architecture.md` with new module paths and dependency policy
- [x] T067 Run full verification: `python -m compileall src && ruff check . && python -m pytest tests/unit -q`
- [x] T068 Run coverage report and record delta in `specs/001-mago-kit-research-to-v1/research.md`
- [x] T069 Final constitution/spec compliance pass; update `specs/001-mago-kit-research-to-v1/checklists/requirements.md`

---

## Dependencies & Execution Order

### Phase Dependencies

- **Phase 1 (Setup)**: immediate.
- **Phase 2 (Foundational)**: depends on Phase 1; blocks US2-US9.
- **US1 (Phase 3)**: depends on Phase 2; MVP/baseline blocker for clean installs.
- **US2-US8 (Phases 4-10)**: depend on US1; can run in parallel by different developers if file conflicts avoided.
- **US9 (Phase 11)**: depends on US1; may run parallel to US3-US8 but is larger/riskier.
- **Polish (Phase 12)**: depends on desired stories complete.

### User Story Dependencies

- **US1**: no story deps after foundational.
- **US2**: benefits from US1 dependency policy; independent of US3-US9.
- **US3-US8**: independent of each other after US1.
- **US9**: independent protocol work; integration seam touches `core/http_client.py` so coordinate with any HTTP refactor.

### Within Each User Story

- Tests (RED) before implementation (GREEN).
- Models/helpers before services/adapters.
- Core implementation before integration/wiring.
- Docs/backlog update before story marked complete.

## Parallel Opportunities

- Setup: T002, T003 parallel.
- Foundational: T006, T007 parallel.
- US1 tests: T009, T010 parallel.
- After US1: US2, US3, US4, US5, US6, US7, US8 can proceed in parallel; US9 in parallel with caution.
- Polish: T064-T066 parallel.

## Implementation Strategy

### MVP First
1. Complete Phases 1-2.
2. Complete US1 (P0-01/P0-02).
3. **STOP/VALIDATE**: clean install/import/tests.
4. Deliver MVP baseline.

### Incremental Delivery
1. US1 → baseline stability.
2. US2 + US3 → core intel/DNS value.
3. US4 + US5 + US6 + US7 → recon/web extraction value.
4. US8 + US9 → defense/protocol depth.
5. Each story adds tests/docs and updates backlog status.

## Notes

- `[P]` tasks must touch different files.
- Keep all new modules small and testable; no empty packages.
- Record permissive-license attribution when adapting code.
- Do not implement P1/P2 backlog items outside spec without amendment.
