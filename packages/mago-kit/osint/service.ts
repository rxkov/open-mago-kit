import { Osint } from "@opencode/schema/osint"
import type {
  OsintCaptureRequest,
  OsintDecision,
  OsintDropRequest,
  OsintRecord,
  OsintRecordRequest,
} from "./contract"

const MAX_RECORDS = 300

export type OsintServiceOptions = {
  readonly allowedTargets?: readonly string[]
}

function normalize(value: string) {
  return value.trim().toLowerCase()
}

function hostAllowed(target: string, entries: readonly string[]) {
  if (!entries.length) return true

  const value = normalize(target)

  return entries.some((entry) => {
    const rule = normalize(entry)

    if (rule.startsWith("*.")) {
      const base = rule.slice(2)

      return value === base || value.endsWith(`.${base}`)
    }

    return value === rule
  })
}

function redactedUrl(url: string | undefined) {
  if (!url) {
    // SAFETY: empty redaction list for absent/invalid URL; no query keys redacted.
    return { url, rules: [] as string[] }
  }

  try {
    const parsed = new URL(url)
    const rules: string[] = []

    for (const key of [...parsed.searchParams.keys()]) {
      if (Osint.SENSITIVE_QUERY_KEYS.has(key.toLowerCase())) {
        parsed.searchParams.set(key, "[REDACTED]")
        rules.push("query_string")
      }
    }

    return { url: parsed.toString(), rules }
  } catch {
    // SAFETY: invalid URL cannot be parsed for query redaction; preserve original.
    return { url, rules: [] as string[] }
  }
}

function decision(record: OsintRecord | undefined, reason: OsintDecision["reason_code"]): OsintDecision {
  if (!record) return { id: "", record_id: "", reason_code: reason, allowed: false, recorded_by: "native" }

  return {
    id: record.id,
    record_id: record.id,
    reason_code: reason,
    allowed: reason === "ALLOWED" || reason === "DROPPED",
    recorded_by: "native",
  }
}

export function createOsintService(options: OsintServiceOptions = {}) {
  const records: OsintRecord[] = []
  const allowed = options.allowedTargets ?? []

  function push(record: OsintRecord) {
    records.unshift(record)

    if (records.length > MAX_RECORDS) records.pop()
  }

  function list() {
    return records.slice()
  }

  function record(request: OsintRecordRequest): OsintDecision {
    const redacted = redactedUrl(request.url)
    const scopeOk = hostAllowed(request.target, allowed)

    const item: OsintRecord = {
      id: request.id,
      module: request.module,
      target: request.target,
      target_type: request.target_type,
      mode: request.mode,
      source: request.source,
      state: scopeOk ? request.status : "denied",
      severity: request.severity,
      finding_id: request.finding_id,
      title: request.title,
      summary: request.summary,
      url: redacted.url,
      request_id: request.request_id,
      pane_id: request.pane_id,
      redactions: redacted.rules,
      occurred_at: request.occurred_at,
      scope_decision: scopeOk ? "in_scope" : "denied",
      policy_decision: scopeOk ? "allowed" : "denied",
      recorded_by: "native",
    }

    push(item)

    return decision(item, scopeOk ? "ALLOWED" : "SCOPE_DENIED")
  }

  function capture(request: OsintCaptureRequest): OsintDecision {
    const scopeOk = hostAllowed(request.target, allowed)
    const id = `osint_${crypto.randomUUID().replaceAll("-", "").slice(0, 12)}`

    const item: OsintRecord = {
      id,
      module: request.module,
      target: request.target,
      target_type: request.target_type,
      mode: request.mode,
      source: request.source ?? "native",
      state: scopeOk ? "queued" : "denied",
      redactions: [],
      occurred_at: new Date().toISOString(),
      scope_decision: scopeOk ? "in_scope" : "denied",
      policy_decision: scopeOk ? "allowed" : "denied",
      recorded_by: "native",
      summary: scopeOk ? "Queued by OSINT workbench" : "Scope denied",
    }

    push(item)

    return decision(item, scopeOk ? "ALLOWED" : "SCOPE_DENIED")
  }

  function drop(request: OsintDropRequest): OsintDecision {
    const index = records.findIndex((record) => record.id === request.id)
    const current = records[index]

    if (!current) return decision(undefined, "NOT_FOUND")

    const dropped: OsintRecord = { ...current, state: "cancelled" }
    records.splice(index, 1, dropped)

    return decision(dropped, "DROPPED")
  }

  return { list, record, capture, drop }
}
