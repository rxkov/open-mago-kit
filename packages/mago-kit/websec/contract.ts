import { WebSec } from "@opencode/schema/websec"
import { Schema } from "effect"

/** URL string accepted by WebSec requests (`http://` or `https://`). */
const HttpUrl = Schema.String.check(Schema.isPattern(/^https?:\/\//))

/** Result codes returned by WebSec service operations. */
export const WEBSEC_REASON_CODES = ["ALLOWED", "ADAPTER_ERROR", "NOT_FOUND", "DROPPED", "TIMEOUT"] as const
/** Lifecycle state for a captured/replayed WebSec record. */
export const WEBSEC_RECORD_STATES = ["pending", "forwarded", "replayed", "dropped"] as const

export const WebSecCaptureRequest = Schema.Struct({ url: HttpUrl })
export type WebSecCaptureRequest = typeof WebSecCaptureRequest.Type
export const WebSecReplayRequest = Schema.Struct({ id: Schema.String })
export type WebSecReplayRequest = typeof WebSecReplayRequest.Type
export const WebSecDropRequest = Schema.Struct({ id: Schema.String })
export type WebSecDropRequest = typeof WebSecDropRequest.Type
export const WebSecForwardRequest = Schema.Struct({ id: Schema.String })
export type WebSecForwardRequest = typeof WebSecForwardRequest.Type
/** Request payload for sending an edited/raw HTTP request through the local WebSec sender. */
export const WebSecSendRequest = Schema.Struct({
  method: Schema.String,
  url: HttpUrl,
  headers: Schema.optionalKey(Schema.Array(Schema.String)),
  body: Schema.optionalKey(Schema.String),
})
/** Input shape accepted by {@link WebSecSendRequest}. */
export type WebSecSendRequest = typeof WebSecSendRequest.Type
export const WebSecRecordRequest = WebSec.Evidence
export type WebSecRecordRequest = WebSec.Evidence
export const WebSecListenRequest = Schema.Struct({
  port: Schema.optionalKey(Schema.Number),
  host: Schema.optionalKey(Schema.String),
  intercept: Schema.optionalKey(Schema.Boolean),
})
export type WebSecListenRequest = typeof WebSecListenRequest.Type
export const WebSecInterceptRequest = Schema.Struct({ intercept: Schema.Boolean })
export type WebSecInterceptRequest = typeof WebSecInterceptRequest.Type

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
  severity: Schema.optionalKey(WebSec.Severity),
  finding_id: Schema.optionalKey(Schema.String),
  title: Schema.optionalKey(Schema.String),
  request_id: Schema.optionalKey(Schema.String),
  pane_id: Schema.optionalKey(Schema.String),
  recorded_by: Schema.Literal("native"),
})
export type WebSecRecord = typeof WebSecRecord.Type

export const WebSecStatus = Schema.Struct({
  running: Schema.Boolean,
  host: Schema.String,
  port: Schema.Number,
  intercept: Schema.Boolean,
  pending: Schema.Number,
  ca_cert_path: Schema.optionalKey(Schema.String),
})
export type WebSecStatus = typeof WebSecStatus.Type

export const WebSecState = Schema.Struct({
  records: Schema.Array(WebSecRecord),
  status: WebSecStatus,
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
