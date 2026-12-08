/**
 * @file packages/mago-kit/tool-pane/capture.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { Schema } from "effect"
import { sha256Hex } from "./hash"
import {
  TOOL_PANE_POLICY_DECISIONS,
  TOOL_PANE_REDACTION_RULES,
  TOOL_PANE_SCOPE_DECISIONS,
  ToolPaneContractError,
  validateToolPaneEvent,
  type ToolPaneEvent,
} from "./contract"

const HttpUrl = Schema.String.check(Schema.isPattern(/^https?:\/\//))

/** ToolPaneCaptureRequest — documented for Open MAGO Kit API/type reference. */
export const ToolPaneCaptureRequest = Schema.Struct({ url: HttpUrl })

/** ToolPaneCaptureRequest — documented for Open MAGO Kit API/type reference. */
export type ToolPaneCaptureRequest = typeof ToolPaneCaptureRequest.Type

/** TOOL_PANE_CAPTURE_REASON_CODES — documented for Open MAGO Kit API/type reference. */
export const TOOL_PANE_CAPTURE_REASON_CODES = [
  "ALLOWED",
  "MISSING_AUTHORIZATION",
  "AUTHORIZATION_EXPIRED",
  "SCOPE_DENIED",
  "POLICY_DENIED",
  "ADAPTER_ERROR",
  "REPLAY_GATE_UNAVAILABLE",
] as const

/** ToolPaneCaptureDecision — documented for Open MAGO Kit API/type reference. */
export const ToolPaneCaptureDecision = Schema.Struct({
  request_id: Schema.String,
  event_id: Schema.String,
  status: Schema.Number,
  mime_type: Schema.String,
  byte_count: Schema.Number,
  duration_ms: Schema.Number,
  allowed: Schema.Boolean,
  stored: Schema.Boolean,
  reason_code: Schema.Literals(TOOL_PANE_CAPTURE_REASON_CODES),
  scope_decision: Schema.Literals(TOOL_PANE_SCOPE_DECISIONS),
  policy_decision: Schema.Literals(TOOL_PANE_POLICY_DECISIONS),
  audit_id: Schema.String,
  audit_hash: Schema.String,
  recorded_by: Schema.Literal("sidecar"),
})

/** ToolPaneCaptureDecision — documented for Open MAGO Kit API/type reference. */
export type ToolPaneCaptureDecision = typeof ToolPaneCaptureDecision.Type

/** ToolPaneCaptureCallOptions — documented for Open MAGO Kit API/type reference. */
export type ToolPaneCaptureCallOptions = {
  readonly signal?: AbortSignal
}

/** ToolPaneCaptureInput — documented for Open MAGO Kit API/type reference. */
export type ToolPaneCaptureInput =
  | string
  | number
  | boolean
  | null
  | undefined
  | readonly ToolPaneCaptureInput[]
  | { readonly [key: string]: ToolPaneCaptureInput }

/** ToolPaneCaptureGate — documented for Open MAGO Kit API/type reference. */
export type ToolPaneCaptureGate = (
  request: ToolPaneCaptureRequest,
  options?: ToolPaneCaptureCallOptions,
) => Promise<ToolPaneCaptureDecision>

type ToolPaneCaptureRecord = { readonly [key: string]: ToolPaneCaptureInput }

/** ToolPaneCaptureEventInput — documented for Open MAGO Kit API/type reference. */
export type ToolPaneCaptureEventInput = {
  readonly priorHash?: string
  readonly sequence?: number
  readonly redactedUrl: string
  readonly status: number
  readonly mimeType: string
  readonly byteCount: number
  readonly durationMs: number
  readonly suffix: string
  readonly paneId: string
  readonly sessionId: string
  readonly authorizationRef: string
  readonly targetRef: string
  readonly redactionRules: readonly (typeof TOOL_PANE_REDACTION_RULES)[number][]
}

function isCaptureRecord(value: ToolPaneCaptureInput): value is ToolPaneCaptureRecord {
  return Object(value) === value && !Array.isArray(value)
}

function requireCaptureRecord(value: ToolPaneCaptureInput, label: string): ToolPaneCaptureRecord {
  if (!isCaptureRecord(value)) throw new ToolPaneContractError("SCHEMA_MISMATCH", `${label} must be an object`)

  return value
}

function decode<T>(schema: Schema.Codec<T, unknown>, value: ToolPaneCaptureInput, label: string): T {
  const decoded = Schema.decodeUnknownOption(schema)(value)

  if (decoded._tag === "None") throw new ToolPaneContractError("SCHEMA_MISMATCH", `${label} is invalid`)

  return decoded.value
}

/** validateToolPaneCaptureRequest — documented for Open MAGO Kit API/type reference. */
export function validateToolPaneCaptureRequest(value: ToolPaneCaptureInput): ToolPaneCaptureRequest {
  const request = requireCaptureRecord(value, "capture request")
  const decoded = Schema.decodeUnknownOption(ToolPaneCaptureRequest)(request)

  if (decoded._tag === "None") {
    throw new ToolPaneContractError("SCHEMA_MISMATCH", "capture request.url must be http(s)")
  }

  return decoded.value
}

/** validateToolPaneCaptureDecision — documented for Open MAGO Kit API/type reference. */
export function validateToolPaneCaptureDecision(value: ToolPaneCaptureInput): ToolPaneCaptureDecision {
  const decision = requireCaptureRecord(value, "capture decision")

  const fields = [
    "request_id",
    "event_id",
    "status",
    "mime_type",
    "byte_count",
    "duration_ms",
    "allowed",
    "stored",
    "reason_code",
    "scope_decision",
    "policy_decision",
    "audit_id",
    "audit_hash",
    "recorded_by",
  ] as const

  for (const field of fields) {
    if (!Object.hasOwn(decision, field)) {
      throw new ToolPaneContractError("MISSING_REQUIRED_FIELD", `capture decision missing ${field}`)
    }
  }

  return decode(ToolPaneCaptureDecision, decision, "capture decision")
}

/** createToolPaneCaptureClient — documented for Open MAGO Kit API/type reference. */
export function createToolPaneCaptureClient(gate: ToolPaneCaptureGate) {
  return {
    async capture(
      value: ToolPaneCaptureInput,
      options?: ToolPaneCaptureCallOptions,
    ): Promise<ToolPaneCaptureDecision> {
      const request = validateToolPaneCaptureRequest(value)

      return validateToolPaneCaptureDecision(await gate(request, options))
    },
  }
}

/** buildToolPaneCaptureEvent — documented for Open MAGO Kit API/type reference. */
export function buildToolPaneCaptureEvent(input: ToolPaneCaptureEventInput): ToolPaneEvent {
  const priorHash = input.priorHash ?? `sha256:${"0".repeat(64)}`
  const sequence = input.sequence ?? 1
  const occurredAt = new Date().toISOString()

  const body = {
    schema_version: "1.0.0",
    event_id: `evt_${input.suffix}`,
    pane_id: input.paneId,
    session_id: input.sessionId,
    panel_ref: "panel_websec",
    session_ref: "sref_websec01",
    plugin_ref: "plugin_openmagokit",
    tool_kind: "generic",
    lifecycle: "streaming",
    occurred_at: occurredAt,
    redaction: {
      applied: input.redactionRules.length > 0,
      rules: input.redactionRules,
      secret_scan: input.redactionRules.length > 0 ? "redacted" : "clean",
    },
    payload: {
      kind: "http_request",
      request_id: `req_${input.suffix}`,
      method: "GET",
      url: input.redactedUrl,
      status: input.status,
      mime_type: input.mimeType,
      byte_count: input.byteCount,
      duration_ms: input.durationMs,
      source_pane_id: input.paneId,
    },
  }

  const auditHash = `sha256:${sha256Hex(priorHash + canonicalJson(body))}`

  return validateToolPaneEvent({
    ...body,
    sidecar_audit: {
      audit_id: `aud_${input.suffix}`,
      audit_hash: auditHash,
      prior_hash: priorHash,
      sequence,
      scope_decision: "in_scope",
      target_ref: input.targetRef,
      authorization_ref: input.authorizationRef,
      policy_decision: "allowed",
      rate_limit_applied: false,
      exec_path: "exec/",
      recorded_by: "sidecar",
    },
  })
}

function canonicalJson(value: ToolPaneCaptureInput): string {
  if (Array.isArray(value)) return `[${value.map(canonicalJson).join(",")}]`

  if (isCaptureRecord(value)) {
    return `{${Object.entries(value)
      .sort(([left], [right]) => left.localeCompare(right))
      .map(([key, item]) => `${JSON.stringify(key)}:${canonicalJson(item)}`)
      .join(",")}}`
  }

  return JSON.stringify(value) ?? "null"
}
