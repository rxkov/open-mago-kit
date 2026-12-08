/**
 * @file packages/mago-kit/tool-pane/replay.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { Schema } from "effect"
import {
  TOOL_PANE_POLICY_DECISIONS,
  TOOL_PANE_SCOPE_DECISIONS,
  ToolPaneContractError,
} from "./contract"

/** TOOL_PANE_REPLAY_REASON_CODES — documented for Open MAGO Kit API/type reference. */
export const TOOL_PANE_REPLAY_REASON_CODES = [
  "ALLOWED",
  "MISSING_AUTHORIZATION",
  "AUTHORIZATION_EXPIRED",
  "SCOPE_DENIED",
  "POLICY_DENIED",
  "REPLAY_DENIED",
  "REPLAY_GATE_UNAVAILABLE",
] as const

/** TOOL_PANE_REPLAY_POLICIES — documented for Open MAGO Kit API/type reference. */
export const TOOL_PANE_REPLAY_POLICIES = ["suggest", "confirm", "auto"] as const

/** TOOL_PANE_REPLAY_RISKS — documented for Open MAGO Kit API/type reference. */
export const TOOL_PANE_REPLAY_RISKS = ["low", "medium", "high", "critical"] as const

/** ToolPaneReplayStep — documented for Open MAGO Kit API/type reference. */
export const ToolPaneReplayStep = Schema.Struct({
  id: Schema.String,
  ordinal: Schema.Number,
  tool: Schema.String,
  argv: Schema.Array(Schema.String),
})

/** ToolPaneReplayRequest — documented for Open MAGO Kit API/type reference. */
export const ToolPaneReplayRequest = Schema.Struct({
  request_id: Schema.String,
  source_event_id: Schema.String,
  pane_id: Schema.String,
  session_id: Schema.String,
  tool_kind: Schema.String,
  target: Schema.String,
  target_ref: Schema.String,
  authorization_ref: Schema.String,
  step: ToolPaneReplayStep,
  policy: Schema.Literals(TOOL_PANE_REPLAY_POLICIES),
  approved: Schema.Boolean,
})

/** ToolPaneReplayRequest — documented for Open MAGO Kit API/type reference. */
export type ToolPaneReplayRequest = typeof ToolPaneReplayRequest.Type

/** ToolPaneReplayDecision — documented for Open MAGO Kit API/type reference. */
export const ToolPaneReplayDecision = Schema.Struct({
  request_id: Schema.String,
  source_event_id: Schema.String,
  allowed: Schema.Boolean,
  reason_code: Schema.Literals(TOOL_PANE_REPLAY_REASON_CODES),
  scope_decision: Schema.Literals(TOOL_PANE_SCOPE_DECISIONS),
  policy_decision: Schema.Literals(TOOL_PANE_POLICY_DECISIONS),
  audit_id: Schema.String,
  audit_hash: Schema.String,
  exec_path: Schema.Literal("exec/"),
  recorded_by: Schema.Literal("sidecar"),
})

/** ToolPaneReplayDecision — documented for Open MAGO Kit API/type reference. */
export type ToolPaneReplayDecision = typeof ToolPaneReplayDecision.Type

/** ToolPaneReplayInput — documented for Open MAGO Kit API/type reference. */
export type ToolPaneReplayInput =
  | string
  | number
  | boolean
  | null
  | undefined
  | readonly ToolPaneReplayInput[]
  | { readonly [key: string]: ToolPaneReplayInput }

/** ToolPaneReplayCallOptions — documented for Open MAGO Kit API/type reference. */
export type ToolPaneReplayCallOptions = {
  readonly signal?: AbortSignal
}

/** ToolPaneReplayGate — documented for Open MAGO Kit API/type reference. */
export type ToolPaneReplayGate = (
  request: ToolPaneReplayRequest,
  options?: ToolPaneReplayCallOptions,
) => Promise<ToolPaneReplayDecision>

type ToolPaneReplayRecord = { readonly [key: string]: ToolPaneReplayInput }

function isReplayRecord(value: ToolPaneReplayInput): value is ToolPaneReplayRecord {
  return Object(value) === value && !Array.isArray(value)
}

function requireReplayRecord(value: ToolPaneReplayInput, label: string): ToolPaneReplayRecord {
  if (!isReplayRecord(value)) throw new ToolPaneContractError("SCHEMA_MISMATCH", `${label} must be an object`)

  return value
}

function requireReplayString(record: ToolPaneReplayRecord, field: string): string {
  const value = record[field]

  if (!Schema.is(Schema.String)(value)) {
    throw new ToolPaneContractError("MISSING_REQUIRED_FIELD", `${field} must be a string`)
  }

  return value
}

function decode<T>(schema: Schema.Codec<T, unknown>, value: ToolPaneReplayInput, label: string): T {
  const decoded = Schema.decodeUnknownOption(schema)(value)

  if (decoded._tag === "None") throw new ToolPaneContractError("SCHEMA_MISMATCH", `${label} is invalid`)

  return decoded.value
}

/** validateToolPaneReplayRequest — documented for Open MAGO Kit API/type reference. */
export function validateToolPaneReplayRequest(value: ToolPaneReplayInput): ToolPaneReplayRequest {
  const request = requireReplayRecord(value, "replay request")

  const fields = [
    "request_id",
    "source_event_id",
    "pane_id",
    "session_id",
    "tool_kind",
    "target",
    "target_ref",
    "authorization_ref",
    "step",
    "policy",
    "approved",
  ] as const

  for (const field of fields) {
    if (!Object.hasOwn(request, field)) {
      throw new ToolPaneContractError("MISSING_REQUIRED_FIELD", `replay request missing ${field}`)
    }
  }

  requireReplayString(request, "request_id")
  requireReplayString(request, "source_event_id")
  requireReplayString(request, "pane_id")
  requireReplayString(request, "session_id")
  requireReplayString(request, "tool_kind")
  requireReplayString(request, "target")
  requireReplayString(request, "target_ref")
  requireReplayString(request, "authorization_ref")

  return decode(ToolPaneReplayRequest, request, "replay request")
}

/** validateToolPaneReplayDecision — documented for Open MAGO Kit API/type reference. */
export function validateToolPaneReplayDecision(value: ToolPaneReplayInput): ToolPaneReplayDecision {
  const decision = requireReplayRecord(value, "replay decision")

  const fields = [
    "request_id",
    "source_event_id",
    "allowed",
    "reason_code",
    "scope_decision",
    "policy_decision",
    "audit_id",
    "audit_hash",
    "exec_path",
    "recorded_by",
  ] as const

  for (const field of fields) {
    if (!Object.hasOwn(decision, field)) {
      throw new ToolPaneContractError("MISSING_REQUIRED_FIELD", `replay decision missing ${field}`)
    }
  }

  return decode(ToolPaneReplayDecision, decision, "replay decision")
}

/** createToolPaneReplayClient — documented for Open MAGO Kit API/type reference. */
export function createToolPaneReplayClient(gate: ToolPaneReplayGate) {
  return {
    async replay(value: ToolPaneReplayInput, options?: ToolPaneReplayCallOptions): Promise<ToolPaneReplayDecision> {
      const request = validateToolPaneReplayRequest(value)

      const decision = validateToolPaneReplayDecision(await gate(request, options))

      if (decision.request_id !== request.request_id || decision.source_event_id !== request.source_event_id) {
        throw new ToolPaneContractError("SCHEMA_MISMATCH", "replay decision does not match request")
      }

      return decision
    },
  }
}
