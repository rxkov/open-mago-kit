import { WebSec } from "@opencode/schema/websec"
import { Schema } from "effect"

const HttpUrl = Schema.String.check(Schema.isPattern(/^https?:\/\//))

export const WEBSEC_REASON_CODES = ["ALLOWED", "SCOPE_DENIED", "ADAPTER_ERROR", "NOT_FOUND", "DROPPED"] as const

export const WEBSEC_RECORD_STATES = ["forwarded", "replayed", "dropped"] as const

export const WebSecCaptureRequest = Schema.Struct({ url: HttpUrl })

export type WebSecCaptureRequest = typeof WebSecCaptureRequest.Type

export const WebSecReplayRequest = Schema.Struct({ id: Schema.String })

export type WebSecReplayRequest = typeof WebSecReplayRequest.Type

export const WebSecDropRequest = Schema.Struct({ id: Schema.String })

export type WebSecDropRequest = typeof WebSecDropRequest.Type

export const WebSecRecordRequest = WebSec.Evidence

export type WebSecRecordRequest = WebSec.Evidence

export const WebSecRecord = Schema.Struct({
  id: Schema.String,
  method: Schema.String,
  url: Schema.String,
  status: Schema.Number,
  mime_type: Schema.String,
  byte_count: Schema.Number,
  duration_ms: Schema.Number,
  source: Schema.String,
  state: Schema.Literals(WEBSEC_RECORD_STATES),
  request_headers: Schema.Array(Schema.String),
  response_headers: Schema.Array(Schema.String),
  request_body: Schema.String,
  response_body: Schema.String,
  redactions: Schema.Array(Schema.String),
  occurred_at: Schema.String,
  scope_decision: Schema.Literals(["in_scope", "denied"]),
  policy_decision: Schema.Literals(["allowed", "denied"]),
  severity: Schema.optionalKey(WebSec.Severity),
  finding_id: Schema.optionalKey(Schema.String),
  title: Schema.optionalKey(Schema.String),
  request_id: Schema.optionalKey(Schema.String),
  pane_id: Schema.optionalKey(Schema.String),
  recorded_by: Schema.Literal("native"),
})

export type WebSecRecord = typeof WebSecRecord.Type

export const WebSecState = Schema.Struct({
  records: Schema.Array(WebSecRecord),
})

export type WebSecState = typeof WebSecState.Type

export const WebSecDecision = Schema.Struct({
  id: Schema.String,
  record_id: Schema.String,
  reason_code: Schema.Literals(WEBSEC_REASON_CODES),
  status: Schema.Number,
  allowed: Schema.Boolean,
  recorded_by: Schema.Literal("native"),
})

export type WebSecDecision = typeof WebSecDecision.Type
