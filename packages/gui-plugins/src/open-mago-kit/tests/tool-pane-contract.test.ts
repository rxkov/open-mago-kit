/**
 * @file packages/gui-plugins/src/open-mago-kit/tests/tool-pane-contract.test.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { describe, expect, test } from "bun:test"
import { type ToolPaneEvent, ToolPaneContractError, validateToolPaneEvent } from "../tool-pane/contract"
import { toolPaneEvent } from "./fixtures/tool-pane"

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
    expect(validateToolPaneEvent(toolPaneEvent()).event_id).toBe("evt_12345678")
  })

  test("rejects missing fork refs before dispatch", () => {
    for (const field of ["event_id", "panel_ref", "session_ref"]) {
      const invalid = toolPaneEvent()
      delete invalid[field]
      expect(failureReason(() => validateToolPaneEvent(invalid))).toBe("MISSING_REQUIRED_FIELD")
    }
  })

  test("rejects unknown lifecycle and tool kinds", () => {
    const unknownLifecycle = toolPaneEvent()
    unknownLifecycle.lifecycle = "archived"
    expect(failureReason(() => validateToolPaneEvent(unknownLifecycle))).toBe("UNKNOWN_LIFECYCLE")

    const unknownToolKind = toolPaneEvent()
    unknownToolKind.tool_kind = "portal-gun"
    expect(failureReason(() => validateToolPaneEvent(unknownToolKind))).toBe("UNKNOWN_TOOL_KIND")
  })

  test("accepts a redacted http_request payload", () => {
    const event = toolPaneEvent({
      tool_kind: "caido-like",
      payload: {
        kind: "http_request",
        request_id: "req_12345678",
        method: "GET",
        url: "https://mago.team/api/session",
        status: 200,
        mime_type: "application/json",
        byte_count: 128,
        duration_ms: 42,
        source_pane_id: "pane_abcd",
      },
    })

    expect(validateToolPaneEvent(event).payload.kind).toBe("http_request")
  })

  test("rejects raw secrets and other unknown fields", () => {
    const rawBody = toolPaneEvent()
    rawBody.raw_body = "GET / HTTP/1.1"
    expect(failureReason(() => validateToolPaneEvent(rawBody))).toBe("UNALLOWED_FIELD")

    const invalid = toolPaneEvent()
    invalid.payload = { kind: "log", level: "info", message: "ok", source: "pane", headers: { host: "x" } }
    expect(failureReason(() => validateToolPaneEvent(invalid))).toBe("UNALLOWED_FIELD")
  })

  test("requires a reason code for failed events", () => {
    const invalid = toolPaneEvent()
    invalid.lifecycle = "failed"
    expect(failureReason(() => validateToolPaneEvent(invalid))).toBe("MISSING_FAILURE_REASON")
  })
})
