/**
 * @file packages/mago-kit/tool-pane/contract.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { Schema } from "effect"

/** TOOL_PANE_SCHEMA_VERSION — documented for Open MAGO Kit API/type reference. */
export const TOOL_PANE_SCHEMA_VERSION = "1.0.0"

/** TOOL_PANE_TOOL_KINDS — documented for Open MAGO Kit API/type reference. */
export const TOOL_PANE_TOOL_KINDS = ["caido-like", "mitmproxy-like", "nmap", "nuclei", "generic"] as const

/** TOOL_PANE_LIFECYCLE_STATES — documented for Open MAGO Kit API/type reference. */
export const TOOL_PANE_LIFECYCLE_STATES = [
  "registered",
  "attached",
  "started",
  "streaming",
  "paused",
  "detached",
  "failed",
] as const

/** TOOL_PANE_PAYLOAD_KINDS — documented for Open MAGO Kit API/type reference. */
export const TOOL_PANE_PAYLOAD_KINDS = ["status", "log", "artifact", "finding_ref", "http_request"] as const

/** TOOL_PANE_REDACTION_RULES — documented for Open MAGO Kit API/type reference. */
export const TOOL_PANE_REDACTION_RULES = [
  "token",
  "credential",
  "authorization",
  "query_string",
  "free_text",
] as const

/** TOOL_PANE_REDACTION_STATES — documented for Open MAGO Kit API/type reference. */
export const TOOL_PANE_REDACTION_STATES = ["clean", "redacted", "failed"] as const

/** TOOL_PANE_SCOPE_DECISIONS — documented for Open MAGO Kit API/type reference. */
export const TOOL_PANE_SCOPE_DECISIONS = ["not_required", "pending", "in_scope", "denied"] as const

/** TOOL_PANE_POLICY_DECISIONS — documented for Open MAGO Kit API/type reference. */
export const TOOL_PANE_POLICY_DECISIONS = ["not_required", "allowed", "denied", "rate_limited"] as const

/** TOOL_PANE_FAILURE_REASON_CODES — documented for Open MAGO Kit API/type reference. */
export const TOOL_PANE_FAILURE_REASON_CODES = [
  "SCHEMA_MISMATCH",
  "REDACTION_FAILED",
  "SCOPE_DENIED",
  "ADAPTER_ERROR",
  "SESSION_CLOSED",
] as const

/** ToolPaneContractReason — documented for Open MAGO Kit API/type reference. */
export type ToolPaneContractReason =
  | "SCHEMA_MISMATCH"
  | "MISSING_REQUIRED_FIELD"
  | "UNALLOWED_FIELD"
  | "UNKNOWN_TOOL_KIND"
  | "UNKNOWN_LIFECYCLE"
  | "UNKNOWN_PAYLOAD"
  | "INVALID_ID"
  | "INVALID_TIMESTAMP"
  | "INVALID_REDACTION"
  | "INVALID_PAYLOAD"
  | "INVALID_AUDIT"
  | "MISSING_FAILURE_REASON"
  | "MISSING_AUTHORIZATION"

/** ToolPaneContractError — documented for Open MAGO Kit API/type reference. */
export class ToolPaneContractError extends Error {
  readonly reason: ToolPaneContractReason

  constructor(reason: ToolPaneContractReason, message: string) {
    super(message)
    this.name = "ToolPaneContractError"
    this.reason = reason
  }
}

/** ToolPaneInputValue — documented for Open MAGO Kit API/type reference. */
export type ToolPaneInputValue = string | number | boolean | null | readonly ToolPaneInputValue[] | ToolPaneEventInput

/** ToolPaneEventInput — documented for Open MAGO Kit API/type reference. */
export type ToolPaneEventInput = { [key: string]: ToolPaneInputValue }

/** ToolPanePayload — documented for Open MAGO Kit API/type reference. */
export type ToolPanePayload =
  | { kind: "status"; state: "ready" | "busy" | "paused" | "detached"; message: string }
  | { kind: "log"; level: "debug" | "info" | "warn" | "error"; message: string; source: string }
  | {
      kind: "artifact"
      artifact_id: string
      relative_path: string
      sha256: string
      byte_count: number
    }
  | {
      kind: "finding_ref"
      finding_id: string
      severity: "info" | "low" | "medium" | "high" | "critical"
      source_pane_id: string
    }
  | {
      kind: "http_request"
      request_id: string
      method: "GET" | "POST" | "PUT" | "PATCH" | "DELETE" | "HEAD" | "OPTIONS"
      url: string
      status: number
      mime_type: string
      byte_count: number
      duration_ms: number
      source_pane_id: string
    }

/** ToolPaneEvent — documented for Open MAGO Kit API/type reference. */
export type ToolPaneEvent = {
  schema_version: "1.0.0"
  event_id: string
  pane_id: string
  session_id: string
  panel_ref: string
  session_ref: string
  plugin_ref?: string
  tool_kind: (typeof TOOL_PANE_TOOL_KINDS)[number]
  lifecycle: (typeof TOOL_PANE_LIFECYCLE_STATES)[number]
  occurred_at: string
  redaction: {
    applied: boolean
    rules: readonly (typeof TOOL_PANE_REDACTION_RULES)[number][]
    secret_scan: (typeof TOOL_PANE_REDACTION_STATES)[number]
  }
  payload: ToolPanePayload
  sidecar_audit: {
    audit_id: string
    audit_hash: string
    prior_hash?: string
    sequence: number
    scope_decision: (typeof TOOL_PANE_SCOPE_DECISIONS)[number]
    scope_ref?: string
    target_ref?: string
    authorization_ref?: string
    policy_decision?: (typeof TOOL_PANE_POLICY_DECISIONS)[number]
    rate_limit_applied: boolean
    exec_path: "exec/"
    recorded_by: "sidecar"
  }
  dedupe_key?: string
  replay_ref?: string
  failure?: {
    reason_code: (typeof TOOL_PANE_FAILURE_REASON_CODES)[number]
    message: string
  }
}

const isString = Schema.is(Schema.String)

const isNumber = Schema.is(Schema.Number)

const isBoolean = Schema.is(Schema.Boolean)

type FieldRules = {
  allowed: ReadonlySet<string>
  required: readonly string[]
}

type PayloadKind = (typeof TOOL_PANE_PAYLOAD_KINDS)[number]

const EVENT_FIELDS: FieldRules = {
  allowed: new Set([
    "schema_version",
    "event_id",
    "pane_id",
    "session_id",
    "panel_ref",
    "session_ref",
    "plugin_ref",
    "tool_kind",
    "lifecycle",
    "occurred_at",
    "redaction",
    "payload",
    "sidecar_audit",
    "dedupe_key",
    "replay_ref",
    "failure",
  ]),
  required: [
    "schema_version",
    "event_id",
    "pane_id",
    "session_id",
    "panel_ref",
    "session_ref",
    "tool_kind",
    "lifecycle",
    "occurred_at",
    "redaction",
    "payload",
    "sidecar_audit",
  ],
}

const REDACTION_FIELDS: FieldRules = {
  allowed: new Set(["applied", "rules", "secret_scan"]),
  required: ["applied", "rules", "secret_scan"],
}

const AUDIT_FIELDS: FieldRules = {
  allowed: new Set([
    "audit_id",
    "audit_hash",
    "prior_hash",
    "sequence",
    "scope_decision",
    "scope_ref",
    "target_ref",
    "authorization_ref",
    "policy_decision",
    "rate_limit_applied",
    "exec_path",
    "recorded_by",
  ]),
  required: [
    "audit_id",
    "audit_hash",
    "sequence",
    "scope_decision",
    "rate_limit_applied",
    "exec_path",
    "recorded_by",
  ],
}

const FAILURE_FIELDS: FieldRules = {
  allowed: new Set(["reason_code", "message"]),
  required: ["reason_code", "message"],
}

const PAYLOAD_FIELDS: Record<PayloadKind, FieldRules> = {
  status: { allowed: new Set(["kind", "state", "message"]), required: ["kind", "state", "message"] },
  log: { allowed: new Set(["kind", "level", "message", "source"]), required: ["kind", "level", "message", "source"] },
  artifact: {
    allowed: new Set(["kind", "artifact_id", "relative_path", "sha256", "byte_count"]),
    required: ["kind", "artifact_id", "relative_path", "sha256", "byte_count"],
  },
  finding_ref: {
    allowed: new Set(["kind", "finding_id", "severity", "source_pane_id"]),
    required: ["kind", "finding_id", "severity", "source_pane_id"],
  },
  http_request: {
    allowed: new Set([
      "kind",
      "request_id",
      "method",
      "url",
      "status",
      "mime_type",
      "byte_count",
      "duration_ms",
      "source_pane_id",
    ]),
    required: [
      "kind",
      "request_id",
      "method",
      "url",
      "status",
      "mime_type",
      "byte_count",
      "duration_ms",
      "source_pane_id",
    ],
  },
}

const ID_PATTERNS = {
  event_id: /^evt_[a-z0-9]{8,64}$/,
  pane_id: /^pane_[a-z0-9]{4,64}$/,
  session_id: /^ses_[a-z0-9]{8,64}$/,
  panel_ref: /^panel_[a-z0-9]{4,64}$/,
  session_ref: /^sref_[a-z0-9]{8,64}$/,
  plugin_ref: /^plugin_[a-z0-9]{4,64}$/,
  dedupe_key: /^dup_[a-f0-9]{16,64}$/,
  replay_ref: /^rel_[a-z0-9]{8,64}$/,
} as const

const AUDIT_ID_PATTERN = /^aud_[a-z0-9]{8,64}$/

const HASH_PATTERN = /^sha256:[0-9a-f]{64}$/

const SHA256_PATTERN = /^[0-9a-f]{64}$/

const DATE_TIME_PATTERN = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})$/

const ARTIFACT_PATH_PATTERN = /^artifacts\/[A-Za-z0-9._/-]{1,200}$/

function isOneOf<T extends string>(values: readonly T[], value: ToolPaneInputValue): value is T {
  return isString(value) && values.some((entry) => entry === value)
}

function isInputRecord(value: ToolPaneInputValue): value is ToolPaneEventInput {
  return Object(value) === value && !Array.isArray(value)
}

function requireRecord(value: ToolPaneInputValue, label: string): ToolPaneEventInput {
  if (!isInputRecord(value)) throw new ToolPaneContractError("SCHEMA_MISMATCH", `${label} must be an object`)

  return value
}

function checkFields(value: ToolPaneInputValue, rules: FieldRules, label: string): ToolPaneEventInput {
  const record = requireRecord(value, label)

  const unknownFields = Object.keys(record).filter((field) => !rules.allowed.has(field))

  if (unknownFields.length > 0) {
    throw new ToolPaneContractError("UNALLOWED_FIELD", `${label} contains ${unknownFields.join(", ")}`)
  }

  const missingFields = rules.required.filter((field) => !Object.hasOwn(record, field))

  if (missingFields.length > 0) {
    throw new ToolPaneContractError("MISSING_REQUIRED_FIELD", `${label} missing ${missingFields.join(", ")}`)
  }

  return record
}

function requireString(
  record: ToolPaneEventInput,
  field: string,
  reason: ToolPaneContractReason,
  message: string,
): string {
  const value = record[field]

  if (!isString(value)) throw new ToolPaneContractError(reason, message)

  return value
}

function optionalString(record: ToolPaneEventInput, field: string): string | undefined {
  const value = record[field]

  if (value === undefined) return undefined

  if (!isString(value)) throw new ToolPaneContractError("INVALID_AUDIT", `${field} must be a string`)

  return value
}

function requirePatternString(
  pattern: RegExp,
  record: ToolPaneEventInput,
  field: string,
  reason: ToolPaneContractReason,
  message: string,
): string {
  const value = requireString(record, field, reason, message)

  if (!pattern.test(value)) throw new ToolPaneContractError(reason, message)

  return value
}

function optionalPatternString(
  pattern: RegExp,
  record: ToolPaneEventInput,
  field: string,
  reason: ToolPaneContractReason,
  message: string,
): string | undefined {
  const value = optionalString(record, field)

  if (value === undefined) return undefined

  if (!pattern.test(value)) throw new ToolPaneContractError(reason, message)

  return value
}

function requireBoolean(
  record: ToolPaneEventInput,
  field: string,
  reason: ToolPaneContractReason,
  message: string,
): boolean {
  const value = record[field]

  if (!isBoolean(value)) throw new ToolPaneContractError(reason, message)

  return value
}

function requireInteger(
  record: ToolPaneEventInput,
  field: string,
  minimum: number,
  reason: ToolPaneContractReason,
  message: string,
): number {
  const value = record[field]

  if (!isNumber(value) || !Number.isInteger(value) || value < minimum) {
    throw new ToolPaneContractError(reason, message)
  }

  return value
}

function requireEnum<T extends string>(
  values: readonly T[],
  record: ToolPaneEventInput,
  field: string,
  reason: ToolPaneContractReason,
  message: string,
): T {
  const value = record[field]

  if (!isOneOf(values, value)) throw new ToolPaneContractError(reason, message)

  return value
}

function optionalEnum<T extends string>(values: readonly T[], record: ToolPaneEventInput, field: string): T | undefined {
  const value = record[field]

  if (value === undefined) return undefined

  if (!isOneOf(values, value)) throw new ToolPaneContractError("INVALID_AUDIT", `${field} is unsupported`)

  return value
}

function validateRedaction(value: ToolPaneInputValue): ToolPaneEvent["redaction"] {
  const record = checkFields(value, REDACTION_FIELDS, "redaction")

  const applied = requireBoolean(record, "applied", "INVALID_REDACTION", "redaction.applied must be a boolean")

  const rules = record.rules

  if (!Array.isArray(rules) || !rules.every((rule) => isOneOf(TOOL_PANE_REDACTION_RULES, rule))) {
    throw new ToolPaneContractError("INVALID_REDACTION", "redaction.rules contains an unsupported rule")
  }

  const secretScan = requireEnum(
    TOOL_PANE_REDACTION_STATES,
    record,
    "secret_scan",
    "INVALID_REDACTION",
    "redaction.secret_scan is unsupported",
  )

  return { applied, rules, secret_scan: secretScan }
}

function validatePayload(value: ToolPaneInputValue): ToolPanePayload {
  const allowedFields = new Set(Object.values(PAYLOAD_FIELDS).flatMap((rules) => [...rules.allowed]))

  const common = checkFields(value, { allowed: allowedFields, required: ["kind"] }, "payload")

  const kind = requireEnum(TOOL_PANE_PAYLOAD_KINDS, common, "kind", "UNKNOWN_PAYLOAD", "payload.kind is unsupported")

  const record = checkFields(common, PAYLOAD_FIELDS[kind], "payload")

  if (kind === "status") {
    const state = requireEnum(
      ["ready", "busy", "paused", "detached"] as const,
      record,
      "state",
      "INVALID_PAYLOAD",
      "status payload is invalid",
    )

    const message = requireString(record, "message", "INVALID_PAYLOAD", "status payload is invalid")

    if (message.length > 256) throw new ToolPaneContractError("INVALID_PAYLOAD", "status payload is invalid")

    return { kind: "status", state, message }
  }

  if (kind === "log") {
    const level = requireEnum(
      ["debug", "info", "warn", "error"] as const,
      record,
      "level",
      "INVALID_PAYLOAD",
      "log payload is invalid",
    )

    const message = requireString(record, "message", "INVALID_PAYLOAD", "log payload is invalid")

    if (message.length > 512) throw new ToolPaneContractError("INVALID_PAYLOAD", "log payload is invalid")

    const source = requireEnum(
      ["pane", "adapter", "sidecar", "event_bus"] as const,
      record,
      "source",
      "INVALID_PAYLOAD",
      "log payload is invalid",
    )

    return { kind: "log", level, message, source }
  }

  if (kind === "artifact") {
    const artifactId = requirePatternString(
      /^art_[a-z0-9]{8,64}$/,
      record,
      "artifact_id",
      "INVALID_PAYLOAD",
      "artifact payload is invalid",
    )

    const relativePath = requirePatternString(
      ARTIFACT_PATH_PATTERN,
      record,
      "relative_path",
      "INVALID_PAYLOAD",
      "artifact payload is invalid",
    )

    const sha256 = requirePatternString(
      SHA256_PATTERN,
      record,
      "sha256",
      "INVALID_PAYLOAD",
      "artifact payload is invalid",
    )

    const byteCount = requireInteger(record, "byte_count", 0, "INVALID_PAYLOAD", "artifact payload is invalid")

    return { kind: "artifact", artifact_id: artifactId, relative_path: relativePath, sha256, byte_count: byteCount }
  }

  if (kind === "finding_ref") {
    const findingId = requirePatternString(
      /^fnd_[a-z0-9]{8,64}$/,
      record,
      "finding_id",
      "INVALID_PAYLOAD",
      "finding_ref payload is invalid",
    )

    const severity = requireEnum(
      ["info", "low", "medium", "high", "critical"] as const,
      record,
      "severity",
      "INVALID_PAYLOAD",
      "finding_ref payload is invalid",
    )

    const sourcePaneId = requirePatternString(
      ID_PATTERNS.pane_id,
      record,
      "source_pane_id",
      "INVALID_PAYLOAD",
      "finding_ref payload is invalid",
    )

    return { kind: "finding_ref", finding_id: findingId, severity, source_pane_id: sourcePaneId }
  }

  const requestId = requirePatternString(
    /^req_[a-z0-9]{8,64}$/,
    record,
    "request_id",
    "INVALID_PAYLOAD",
    "http_request payload is invalid",
  )

  const method = requireEnum(
    ["GET", "POST", "PUT", "PATCH", "DELETE", "HEAD", "OPTIONS"] as const,
    record,
    "method",
    "INVALID_PAYLOAD",
    "http_request payload is invalid",
  )

  const url = requireString(record, "url", "INVALID_PAYLOAD", "http_request payload is invalid")

  if (url.length > 2048 || (!url.startsWith("http://") && !url.startsWith("https://"))) {
    throw new ToolPaneContractError("INVALID_PAYLOAD", "http_request payload is invalid")
  }

  const status = requireInteger(record, "status", 0, "INVALID_PAYLOAD", "http_request payload is invalid")

  if (status > 599) throw new ToolPaneContractError("INVALID_PAYLOAD", "http_request payload is invalid")

  const mimeType = requireString(record, "mime_type", "INVALID_PAYLOAD", "http_request payload is invalid")

  if (mimeType.length > 128) throw new ToolPaneContractError("INVALID_PAYLOAD", "http_request payload is invalid")

  const byteCount = requireInteger(record, "byte_count", 0, "INVALID_PAYLOAD", "http_request payload is invalid")

  const durationMs = requireInteger(record, "duration_ms", 0, "INVALID_PAYLOAD", "http_request payload is invalid")

  const sourcePaneId = requirePatternString(
    ID_PATTERNS.pane_id,
    record,
    "source_pane_id",
    "INVALID_PAYLOAD",
    "http_request payload is invalid",
  )

  return {
    kind: "http_request",
    request_id: requestId,
    method,
    url,
    status,
    mime_type: mimeType,
    byte_count: byteCount,
    duration_ms: durationMs,
    source_pane_id: sourcePaneId,
  }
}

function validateAudit(value: ToolPaneInputValue): ToolPaneEvent["sidecar_audit"] {
  const record = checkFields(value, AUDIT_FIELDS, "sidecar_audit")

  const auditId = requirePatternString(
    AUDIT_ID_PATTERN,
    record,
    "audit_id",
    "INVALID_AUDIT",
    "sidecar audit record is invalid",
  )

  const auditHash = requirePatternString(
    HASH_PATTERN,
    record,
    "audit_hash",
    "INVALID_AUDIT",
    "sidecar audit record is invalid",
  )

  const priorHash = optionalPatternString(
    HASH_PATTERN,
    record,
    "prior_hash",
    "INVALID_AUDIT",
    "sidecar audit record is invalid",
  )

  const sequence = requireInteger(record, "sequence", 1, "INVALID_AUDIT", "sidecar audit metadata is invalid")

  const scopeDecision = requireEnum(
    TOOL_PANE_SCOPE_DECISIONS,
    record,
    "scope_decision",
    "INVALID_AUDIT",
    "sidecar audit metadata is invalid",
  )

  const scopeRef = optionalString(record, "scope_ref")

  const targetRef = optionalString(record, "target_ref")

  const authorizationRef = optionalString(record, "authorization_ref")

  const policyDecision = optionalEnum(TOOL_PANE_POLICY_DECISIONS, record, "policy_decision")

  const rateLimitApplied = requireBoolean(
    record,
    "rate_limit_applied",
    "INVALID_AUDIT",
    "sidecar audit metadata is invalid",
  )

  const execPath = requireEnum(
    ["exec/"] as const,
    record,
    "exec_path",
    "INVALID_AUDIT",
    "sidecar audit metadata is invalid",
  )

  const recordedBy = requireEnum(
    ["sidecar"] as const,
    record,
    "recorded_by",
    "INVALID_AUDIT",
    "sidecar audit metadata is invalid",
  )

  return {
    audit_id: auditId,
    audit_hash: auditHash,
    prior_hash: priorHash,
    sequence,
    scope_decision: scopeDecision,
    scope_ref: scopeRef,
    target_ref: targetRef,
    authorization_ref: authorizationRef,
    policy_decision: policyDecision,
    rate_limit_applied: rateLimitApplied,
    exec_path: execPath,
    recorded_by: recordedBy,
  }
}

function validateFailure(value: ToolPaneInputValue): NonNullable<ToolPaneEvent["failure"]> {
  const record = checkFields(value, FAILURE_FIELDS, "failure")

  const reasonCode = requireEnum(
    TOOL_PANE_FAILURE_REASON_CODES,
    record,
    "reason_code",
    "MISSING_FAILURE_REASON",
    "failure.reason_code is required",
  )

  const message = requireString(record, "message", "MISSING_FAILURE_REASON", "failure.message is required")

  return { reason_code: reasonCode, message }
}

function requiredFailure(value: ToolPaneInputValue | undefined): ToolPaneEvent["failure"] {
  if (value === undefined) throw new ToolPaneContractError("MISSING_FAILURE_REASON", "failed events require a reason code")

  return validateFailure(value)
}

function optionalFailure(value: ToolPaneInputValue | undefined): ToolPaneEvent["failure"] {
  if (value !== undefined) throw new ToolPaneContractError("UNALLOWED_FIELD", "failure is only valid for failed events")

  return undefined
}

/** validateToolPaneEvent — documented for Open MAGO Kit API/type reference. */
export function validateToolPaneEvent(value: ToolPaneEventInput): ToolPaneEvent {
  const event = checkFields(value, EVENT_FIELDS, "event")

  if (event.schema_version !== TOOL_PANE_SCHEMA_VERSION) {
    throw new ToolPaneContractError("SCHEMA_MISMATCH", "schema_version must be 1.0.0")
  }

  const eventId = requirePatternString(
    ID_PATTERNS.event_id,
    event,
    "event_id",
    "INVALID_ID",
    "event_id has an invalid stable ID",
  )

  const paneId = requirePatternString(
    ID_PATTERNS.pane_id,
    event,
    "pane_id",
    "INVALID_ID",
    "pane_id has an invalid stable ID",
  )

  const sessionId = requirePatternString(
    ID_PATTERNS.session_id,
    event,
    "session_id",
    "INVALID_ID",
    "session_id has an invalid stable ID",
  )

  const panelRef = requirePatternString(
    ID_PATTERNS.panel_ref,
    event,
    "panel_ref",
    "INVALID_ID",
    "panel_ref has an invalid stable ID",
  )

  const sessionRef = requirePatternString(
    ID_PATTERNS.session_ref,
    event,
    "session_ref",
    "INVALID_ID",
    "session_ref has an invalid stable ID",
  )

  const pluginRef = optionalPatternString(
    ID_PATTERNS.plugin_ref,
    event,
    "plugin_ref",
    "INVALID_ID",
    "plugin_ref has an invalid stable ID",
  )

  const toolKind = requireEnum(
    TOOL_PANE_TOOL_KINDS,
    event,
    "tool_kind",
    "UNKNOWN_TOOL_KIND",
    "tool_kind is unsupported",
  )

  const lifecycle = requireEnum(
    TOOL_PANE_LIFECYCLE_STATES,
    event,
    "lifecycle",
    "UNKNOWN_LIFECYCLE",
    "lifecycle is unsupported",
  )

  const occurredAt = requirePatternString(
    DATE_TIME_PATTERN,
    event,
    "occurred_at",
    "INVALID_TIMESTAMP",
    "occurred_at must be an RFC 3339 timestamp",
  )

  const redaction = validateRedaction(event.redaction)

  const payload = validatePayload(event.payload)

  const audit = validateAudit(event.sidecar_audit)

  const failure = lifecycle === "failed" ? requiredFailure(event.failure) : optionalFailure(event.failure)

  const dedupeKey = optionalPatternString(
    ID_PATTERNS.dedupe_key,
    event,
    "dedupe_key",
    "INVALID_ID",
    "dedupe_key has an invalid stable ID",
  )

  const replayRef = optionalPatternString(
    ID_PATTERNS.replay_ref,
    event,
    "replay_ref",
    "INVALID_ID",
    "replay_ref has an invalid stable ID",
  )

  if (
    (audit.scope_decision === "in_scope" || audit.scope_decision === "denied") &&
    (audit.target_ref === undefined || audit.authorization_ref === undefined)
  ) {
    throw new ToolPaneContractError("MISSING_AUTHORIZATION", "scoped events require target and authorization refs")
  }

  return {
    schema_version: TOOL_PANE_SCHEMA_VERSION,
    event_id: eventId,
    pane_id: paneId,
    session_id: sessionId,
    panel_ref: panelRef,
    session_ref: sessionRef,
    plugin_ref: pluginRef,
    tool_kind: toolKind,
    lifecycle,
    occurred_at: occurredAt,
    redaction,
    payload,
    sidecar_audit: audit,
    dedupe_key: dedupeKey,
    replay_ref: replayRef,
    failure,
  }
}
