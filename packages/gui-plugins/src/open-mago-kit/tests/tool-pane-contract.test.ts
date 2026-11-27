import { describe, expect, test } from "bun:test"
import {
  type ToolPaneEvent,
  type ToolPaneEventInput,
  ToolPaneContractError,
  validateToolPaneEvent,
} from "../tool-pane/contract"

const hash = `sha256:${"1".repeat(64)}`

function toolEvent(): ToolPaneEventInput {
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
      audit_hash: hash,
      sequence: 1,
      scope_decision: "in_scope",
      target_ref: "tgt_12345678",
      authorization_ref: "auth_12345678",
      policy_decision: "allowed",
      rate_limit_applied: false,
      exec_path: "exec/",
      recorded_by: "sidecar",
    },
  }
}

function failureReason(run: () => ToolPaneEvent): string {
  try {
    run()
  } catch (error) {
    if (error instanceof ToolPaneContractError) return error.reason

    throw error
  }

  throw new Error("expected ToolPaneContractError")
}

describe("tool pane contract", () => {
  test("accepts a complete read-only event", () => {
    expect(validateToolPaneEvent(toolEvent()).event_id).toBe("evt_12345678")
  })

  test("rejects missing fork refs before dispatch", () => {
    for (const field of ["event_id", "panel_ref", "session_ref"]) {
      const invalid = toolEvent()
      delete invalid[field]
      expect(failureReason(() => validateToolPaneEvent(invalid))).toBe("MISSING_REQUIRED_FIELD")
    }
  })

  test("rejects unknown lifecycle and tool kinds", () => {
    const unknownLifecycle = toolEvent()
    unknownLifecycle.lifecycle = "archived"
    expect(failureReason(() => validateToolPaneEvent(unknownLifecycle))).toBe("UNKNOWN_LIFECYCLE")

    const unknownToolKind = toolEvent()
    unknownToolKind.tool_kind = "portal-gun"
    expect(failureReason(() => validateToolPaneEvent(unknownToolKind))).toBe("UNKNOWN_TOOL_KIND")
  })

  test("rejects raw secrets and other unknown fields", () => {
    const rawBody = toolEvent()
    rawBody.raw_body = "GET / HTTP/1.1"
    expect(failureReason(() => validateToolPaneEvent(rawBody))).toBe("UNALLOWED_FIELD")

    const invalid = toolEvent()
    invalid.payload = { kind: "log", level: "info", message: "ok", source: "pane", headers: { host: "x" } }
    expect(failureReason(() => validateToolPaneEvent(invalid))).toBe("UNALLOWED_FIELD")
  })

  test("requires a reason code for failed events", () => {
    const invalid = toolEvent()
    invalid.lifecycle = "failed"
    expect(failureReason(() => validateToolPaneEvent(invalid))).toBe("MISSING_FAILURE_REASON")
  })
})
