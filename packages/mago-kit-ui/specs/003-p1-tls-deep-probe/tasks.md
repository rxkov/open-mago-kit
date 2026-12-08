# Tasks: P1-02 TLS/Cert Deep Probe

## Phase 1 - Spec
- [x] T001 Create spec/plan/tasks/checklist

## Phase 2 - Tests (Red)
- [x] T010 Cert parsing fixture tests (subject/SAN/issuer/expiry/fingerprint)
- [x] T011 Hostname/SAN validation tests
- [x] T012 Probe scoring/finding tests (weak proto, expired, expiring)
- [x] T013 Compatibility tests for web.tls_probe_core

## Phase 3 - Implementation (Green)
- [x] T020 Implement models/certs/probe modules
- [x] T021 Wire web.tls_probe_core compatibility

## Phase 4 - Verification
- [x] T030 Run compileall, pytest, ruff
- [x] T031 Update backlog and commit by phase
