/**
 * @file packages/mago-kit/osint/contract.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { Osint } from "@opencode/schema/osint"
import { Schema } from "effect"

/** Result codes returned by OSINT service operations. */
export const OSINT_REASON_CODES = ["ALLOWED", "ADAPTER_ERROR", "NOT_FOUND", "DROPPED", "TIMEOUT"] as const

/** Lifecycle state for an OSINT run/output record. */
export const OSINT_RECORD_STATES = ["queued", "running", "completed", "failed", "denied", "cancelled"] as const

/** Evidence payload recorded into OSINT history. */
export const OsintRecordRequest = Osint.Evidence

/** OsintRecordRequest — documented for Open MAGO Kit API/type reference. */
export type OsintRecordRequest = Osint.Evidence

/** Input for cancelling/removing an OSINT run record by id. */
export const OsintDropRequest = Schema.Struct({ id: Schema.String })

/** OsintDropRequest — documented for Open MAGO Kit API/type reference. */
export type OsintDropRequest = typeof OsintDropRequest.Type

/** Input for executing a real OSINT module run. */
export const OsintCaptureRequest = Schema.Struct({
  target: Schema.String,
  target_type: Osint.TargetType,
  module: Schema.String,
  mode: Osint.Mode,
  args: Schema.optionalKey(Schema.Array(Schema.String)),
  source: Schema.optionalKey(Schema.String),
})

/** OsintCaptureRequest — documented for Open MAGO Kit API/type reference. */
export type OsintCaptureRequest = typeof OsintCaptureRequest.Type

/** Normalized OSINT run/output record stored in memory and shown in GUI. */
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
  recorded_by: Schema.Literal("native"),
})

/** OsintRecord — documented for Open MAGO Kit API/type reference. */
export type OsintRecord = typeof OsintRecord.Type

/** Full OSINT IPC state. */
export const OsintState = Schema.Struct({
  records: Schema.Array(OsintRecord),
})

/** OsintState — documented for Open MAGO Kit API/type reference. */
export type OsintState = typeof OsintState.Type

/** Result of an OSINT action (capture/drop/record). */
export const OsintDecision = Schema.Struct({
  id: Schema.String,
  record_id: Schema.String,
  reason_code: Schema.Literals(OSINT_REASON_CODES),
  allowed: Schema.Boolean,
  recorded_by: Schema.Literal("native"),
})

/** OsintDecision — documented for Open MAGO Kit API/type reference. */
export type OsintDecision = typeof OsintDecision.Type

/** OSINT module metadata returned by the local mago-kit CLI. */
export const OsintModule = Schema.Struct({
  id: Schema.String,
  name: Schema.String,
  description: Schema.String,
})
/** OsintModule — documented for Open MAGO Kit API/type reference. */
export type OsintModule = typeof OsintModule.Type

/** Module list payload returned by IPC. */
export const OsintModules = Schema.Struct({
  modules: Schema.Array(OsintModule),
})
/** OsintModules — documented for Open MAGO Kit API/type reference. */
export type OsintModules = typeof OsintModules.Type
