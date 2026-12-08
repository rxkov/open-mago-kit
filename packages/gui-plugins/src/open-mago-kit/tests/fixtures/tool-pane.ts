/**
 * @file packages/gui-plugins/src/open-mago-kit/tests/fixtures/tool-pane.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { type ToolPaneEvent, type ToolPaneEventInput, validateToolPaneEvent } from "../../tool-pane/contract"

/** toolPaneHash — documented for Open MAGO Kit API/type reference. */
export const toolPaneHash = `sha256:${"1".repeat(64)}`

/** toolPaneEvent — documented for Open MAGO Kit API/type reference. */
export function toolPaneEvent(overrides: Partial<ToolPaneEventInput> = {}): ToolPaneEventInput {
  return {
    schema_version: "1.0.0",
    event_id: "evt_12345678",
    pane_id: "pane_abcd",
    session_id: "ses_12345678",
    panel_ref: "panel_abcd",
    session_ref: "sref_12345678",
    plugin_ref: "plugin_abcd",
    tool_kind: "nmap",
    lifecycle: "streaming",
    occurred_at: "2026-11-27T00:00:00Z",
    redaction: { applied: true, rules: ["token"], secret_scan: "redacted" },
    payload: { kind: "log", level: "info", message: "scan complete", source: "sidecar" },
    sidecar_audit: {
      audit_id: "aud_12345678",
      audit_hash: toolPaneHash,
      sequence: 1,
      scope_decision: "in_scope",
      target_ref: "tgt_12345678",
      authorization_ref: "auth_12345678",
      policy_decision: "allowed",
      rate_limit_applied: false,
      exec_path: "exec/",
      recorded_by: "sidecar",
    },
    ...overrides,
  }
}

/** validToolPaneEvent — documented for Open MAGO Kit API/type reference. */
export function validToolPaneEvent(overrides: Partial<ToolPaneEventInput> = {}): ToolPaneEvent {
  return validateToolPaneEvent(toolPaneEvent(overrides))
}
