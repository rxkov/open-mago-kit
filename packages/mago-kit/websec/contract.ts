/**
 * @file packages/mago-kit/websec/contract.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { WebSec } from "@opencode/schema/websec"
import { Schema } from "effect"

/** URL string accepted by WebSec requests (`http://` or `https://`). */
const HttpUrl = Schema.String.check(Schema.isPattern(/^https?:\/\//))

/** Result codes returned by WebSec service operations. */
export const WEBSEC_REASON_CODES = ["ALLOWED", "ADAPTER_ERROR", "NOT_FOUND", "DROPPED", "TIMEOUT"] as const
/** Lifecycle state for a captured/replayed WebSec record. */
export const WEBSEC_RECORD_STATES = ["pending", "forwarded", "replayed", "dropped"] as const

/** Input for capturing a URL through the local WebSec fetch path. */
export const WebSecCaptureRequest = Schema.Struct({ url: HttpUrl })
/** WebSecCaptureRequest — documented for Open MAGO Kit API/type reference. */
export type WebSecCaptureRequest = typeof WebSecCaptureRequest.Type
/** Input for replaying a previously recorded WebSec request by id. */
export const WebSecReplayRequest = Schema.Struct({ id: Schema.String })
/** WebSecReplayRequest — documented for Open MAGO Kit API/type reference. */
export type WebSecReplayRequest = typeof WebSecReplayRequest.Type
/** Input for dropping a pending/recorded WebSec request by id. */
export const WebSecDropRequest = Schema.Struct({ id: Schema.String })
/** WebSecDropRequest — documented for Open MAGO Kit API/type reference. */
export type WebSecDropRequest = typeof WebSecDropRequest.Type
/** Input for forwarding a pending intercepted WebSec request by id. */
export const WebSecForwardRequest = Schema.Struct({ id: Schema.String })
/** WebSecForwardRequest — documented for Open MAGO Kit API/type reference. */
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
/** Evidence payload recorded by the model/tooling into WebSec history. */
export const WebSecRecordRequest = WebSec.Evidence
/** WebSecRecordRequest — documented for Open MAGO Kit API/type reference. */
export type WebSecRecordRequest = WebSec.Evidence
/** Options for starting/configuring the local WebSec proxy listener. */
export const WebSecListenRequest = Schema.Struct({
  port: Schema.optionalKey(Schema.Number),
  host: Schema.optionalKey(Schema.String),
  intercept: Schema.optionalKey(Schema.Boolean),
})
/** WebSecListenRequest — documented for Open MAGO Kit API/type reference. */
export type WebSecListenRequest = typeof WebSecListenRequest.Type
/** Input for toggling intercept mode. */
export const WebSecInterceptRequest = Schema.Struct({ intercept: Schema.Boolean })
/** WebSecInterceptRequest — documented for Open MAGO Kit API/type reference. */
export type WebSecInterceptRequest = typeof WebSecInterceptRequest.Type

/** Normalized WebSec request/response record stored in memory and shown in GUI. */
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
/** WebSecRecord — documented for Open MAGO Kit API/type reference. */
export type WebSecRecord = typeof WebSecRecord.Type

/** Current local proxy status exposed to the GUI. */
export const WebSecStatus = Schema.Struct({
  running: Schema.Boolean,
  host: Schema.String,
  port: Schema.Number,
  intercept: Schema.Boolean,
  pending: Schema.Number,
  ca_cert_path: Schema.optionalKey(Schema.String),
})
/** WebSecStatus — documented for Open MAGO Kit API/type reference. */
export type WebSecStatus = typeof WebSecStatus.Type

/** Full WebSec IPC state (records + proxy status). */
export const WebSecState = Schema.Struct({
  records: Schema.Array(WebSecRecord),
  status: WebSecStatus,
})
/** WebSecState — documented for Open MAGO Kit API/type reference. */
export type WebSecState = typeof WebSecState.Type

/** Result of a WebSec action (capture/replay/send/drop/forward/record). */
export const WebSecDecision = Schema.Struct({
  id: Schema.String,
  record_id: Schema.String,
  reason_code: Schema.Literals(WEBSEC_REASON_CODES),
  status: Schema.Number,
  allowed: Schema.Boolean,
  recorded_by: Schema.Literal("native"),
})
/** WebSecDecision — documented for Open MAGO Kit API/type reference. */
export type WebSecDecision = typeof WebSecDecision.Type
