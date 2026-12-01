import { Osint } from "@opencode/schema/osint"
import { Schema } from "effect"

export const OSINT_REASON_CODES = ["ALLOWED", "SCOPE_DENIED", "ADAPTER_ERROR", "NOT_FOUND", "DROPPED"] as const

export const OSINT_RECORD_STATES = ["queued", "running", "completed", "failed", "denied", "cancelled"] as const

export const OsintRecordRequest = Osint.Evidence

export type OsintRecordRequest = Osint.Evidence

export const OsintDropRequest = Schema.Struct({ id: Schema.String })

export type OsintDropRequest = typeof OsintDropRequest.Type

export const OsintCaptureRequest = Schema.Struct({
  target: Schema.String,
  target_type: Osint.TargetType,
  module: Schema.String,
  mode: Osint.Mode,
  source: Schema.optionalKey(Schema.String),
})

export type OsintCaptureRequest = typeof OsintCaptureRequest.Type

export const OsintRecord = Schema.Struct({
  id: Schema.String,
  module: Schema.String,
  target: Schema.String,
  target_type: Osint.TargetType,
  mode: Osint.Mode,
  source: Schema.String,
  state: Schema.Literals(OSINT_RECORD_STATES),
  severity: Schema.optionalKey(Osint.Severity),
  finding_id: Schema.optionalKey(Schema.String),
  title: Schema.optionalKey(Schema.String),
  summary: Schema.optionalKey(Schema.String),
  url: Schema.optionalKey(Schema.String),
  request_id: Schema.optionalKey(Schema.String),
  pane_id: Schema.optionalKey(Schema.String),
  redactions: Schema.Array(Schema.String),
  occurred_at: Schema.String,
  scope_decision: Schema.Literals(["in_scope", "denied"]),
  policy_decision: Schema.Literals(["allowed", "denied"]),
  recorded_by: Schema.Literal("native"),
})

export type OsintRecord = typeof OsintRecord.Type

export const OsintState = Schema.Struct({
  records: Schema.Array(OsintRecord),
})

export type OsintState = typeof OsintState.Type

export const OsintDecision = Schema.Struct({
  id: Schema.String,
  record_id: Schema.String,
  reason_code: Schema.Literals(OSINT_REASON_CODES),
  allowed: Schema.Boolean,
  recorded_by: Schema.Literal("native"),
})

export type OsintDecision = typeof OsintDecision.Type
