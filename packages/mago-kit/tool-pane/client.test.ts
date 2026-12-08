/**
 * @file packages/mago-kit/tool-pane/client.test.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { describe, expect, test } from "bun:test"
import { type ToolPaneEvent, type ToolPaneEventInput, ToolPaneContractError } from "./contract"
import { createToolPaneEnvelopeClient } from "./client"

const auditHash = `sha256:${"1".repeat(64)}`

function toolPaneEventInput(overrides: Partial<ToolPaneEventInput> = {}): ToolPaneEventInput {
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
      audit_hash: auditHash,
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

describe("tool pane envelope client", () => {
  test("validates before dispatch and returns the validated event", () => {
    const dispatched: unknown[] = []
    const client = createToolPaneEnvelopeClient((event: ToolPaneEvent) => dispatched.push(event))
    const input = toolPaneEventInput()

    const event = client.dispatch(input)

    expect(dispatched).toEqual([event])
    expect(event.event_id).toBe("evt_12345678")
  })

  test("never dispatches an invalid envelope", () => {
    const dispatched: unknown[] = []
    const client = createToolPaneEnvelopeClient((event: ToolPaneEvent) => dispatched.push(event))

    expect(() => client.dispatch(toolPaneEventInput({ schema_version: "2.0.0" }))).toThrow(ToolPaneContractError)
    expect(dispatched).toEqual([])
  })

  test("derives identical stable IDs and audit refs from the same envelope", () => {
    const client = createToolPaneEnvelopeClient(() => undefined)
    const input = toolPaneEventInput()

    const refs = client.refs(input)

    expect(refs).toEqual({
      event_id: "evt_12345678",
      pane_id: "pane_abcd",
      session_id: "ses_12345678",
      panel_ref: "panel_abcd",
      session_ref: "sref_12345678",
      event_ref: "evt_12345678:1",
      audit_id: "aud_12345678",
      audit_hash: auditHash,
      audit_ref: `aud_12345678:${auditHash}`,
      prior_hash: undefined,
      sequence: 1,
    })
    expect(client.refs({ ...input })).toEqual(refs)
  })
})
