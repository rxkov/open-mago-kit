# Feature Spec: P1-03 Cloud Posture Checks

## Goal
Add small, high-signal cloud posture checks under `src/cloud/posture/` with normalized findings. Inputs are cloud config snapshots (mockable dict/JSON), not live SDK calls by default.

## Scope
- In: rule registry, checks for AWS S3 public/unencrypted, SG open ingress, IAM wildcard/admin hints, CloudTrail/logging disabled; normalized finding schema; mocked config tests.
- Out: live cloud scanning by default, AGPL code, full Prowler/Checkov parity.

## Acceptance
- `src/cloud/posture/` exposes `evaluate_*`/`scan_config` API.
- Findings have rule_id, severity, resource, title, detail, remediation.
- Mocked cloud config tests pass.
- Gates pass.
