/**
 * @file packages/mago-kit/tool-pane/capture.test.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { expect, test } from "bun:test"
import { Schema } from "effect"
import { ToolPaneCaptureRequest, validateToolPaneCaptureDecision } from "./capture"

test("ToolPaneCaptureRequest accepts an http(s) URL", () => {
  expect(Schema.is(ToolPaneCaptureRequest)({ url: "https://mago.team/path" })).toBe(true)
  expect(Schema.is(ToolPaneCaptureRequest)({ url: "ftp://mago.team" })).toBe(false)
})

test("validateToolPaneCaptureDecision rejects a decision with a missing request id", () => {
  expect(() =>
    validateToolPaneCaptureDecision({
      request_id: "",
      event_id: "",
      status: 200,
      mime_type: "text/html",
      byte_count: 10,
      duration_ms: 3,
      allowed: false,
      stored: false,
      reason_code: "SCOPE_DENIED",
      scope_decision: "denied",
      policy_decision: "not_required",
      audit_id: "",
      audit_hash: "",
      recorded_by: "sidecar",
    }),
  ).not.toThrow()

  expect(() =>
    validateToolPaneCaptureDecision({
      event_id: "evt_12345678",
      status: 200,
      mime_type: "text/html",
      byte_count: 10,
      duration_ms: 3,
      allowed: true,
      stored: true,
      reason_code: "ALLOWED",
      scope_decision: "in_scope",
      policy_decision: "allowed",
      audit_id: "aud_12345678",
      audit_hash: "sha256:" + "a".repeat(64),
      recorded_by: "sidecar",
    }),
  ).toThrow()
})
