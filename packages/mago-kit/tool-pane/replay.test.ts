/**
 * @file packages/mago-kit/tool-pane/replay.test.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { describe, expect, test } from "bun:test"
import { ToolPaneContractError } from "./contract"
import {
  createToolPaneReplayClient,
  validateToolPaneReplayDecision,
  validateToolPaneReplayRequest,
  type ToolPaneReplayDecision,
  type ToolPaneReplayRequest,
} from "./replay"

const request: ToolPaneReplayRequest = {
  request_id: "req_12345678",
  source_event_id: "evt_12345678",
  pane_id: "pane_abcd",
  session_id: "ses_12345678",
  tool_kind: "nmap",
  target: "mago.team",
  target_ref: "tgt_12345678",
  authorization_ref: "auth_12345678",
  step: { id: "s1", ordinal: 1, tool: "echo", argv: ["echo", "mago.team"] },
  policy: "auto",
  approved: true,
}

const decision: ToolPaneReplayDecision = {
  request_id: request.request_id,
  source_event_id: request.source_event_id,
  allowed: false,
  reason_code: "SCOPE_DENIED",
  scope_decision: "denied",
  policy_decision: "not_required",
  audit_id: "aud_12345678",
  audit_hash: "sha256:" + "a".repeat(64),
  exec_path: "exec/",
  recorded_by: "sidecar",
}

describe("tool pane replay client", () => {

  test("validates request and decision shapes", () => {
    expect(validateToolPaneReplayRequest(request)).toEqual(request)
    expect(validateToolPaneReplayDecision(decision)).toEqual(decision)
    expect(() => validateToolPaneReplayRequest({ ...request, authorization_ref: undefined })).toThrow(
      ToolPaneContractError,
    )
    expect(() => validateToolPaneReplayDecision({ ...decision, recorded_by: "fork" })).toThrow(ToolPaneContractError)
  })

  test("calls the sidecar gate on every replay without caching decisions", async () => {
    const calls: ToolPaneReplayRequest[] = []

    const client = createToolPaneReplayClient(async (input) => {
      calls.push(input)

      return calls.length === 1 ? decision : { ...decision, reason_code: "POLICY_DENIED", policy_decision: "denied" }
    })

    const first = await client.replay(request)

    const second = await client.replay(request)

    expect(calls).toEqual([request, request])
    expect(first.reason_code).toBe("SCOPE_DENIED")
    expect(second.reason_code).toBe("POLICY_DENIED")
  })

  test("rejects a decision that belongs to another request", async () => {
    const client = createToolPaneReplayClient(async () => ({ ...decision, request_id: "req_other" }))
    expect(client.replay(request)).rejects.toThrow(ToolPaneContractError)
  })
})
