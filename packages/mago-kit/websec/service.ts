import { randomUUID } from "node:crypto"
import { readFile } from "node:fs/promises"
import { request as httpRequest } from "node:http"
import { request as httpsRequest } from "node:https"
import { WebSec } from "@opencode/schema/websec"
import type {
  WebSecCaptureRequest,
  WebSecDecision,
  WebSecDropRequest,
  WebSecRecord,
  WebSecRecordRequest,
  WebSecReplayRequest,
} from "./contract"

const MAX_BODY_BYTES = 8_192

const MAX_RECORDS = 200

const SENSITIVE_HEADERS = new Set([
  "authorization",
  "proxy-authorization",
  "cookie",
  "set-cookie",
  "x-api-key",
  "x-auth-token",
])

const BODY_RULES = [
  {
    name: "authorization",
    pattern: /\b(authorization|proxy-authorization)\s*:\s*[^\r\n]+/gi,
    replacement: "$1: [REDACTED]",
  },
  {
    name: "credential",
    pattern: /("?(?:password|passwd|secret|api[_-]?key|access[_-]?token|refresh[_-]?token|session[_-]?token)"?\s*[:=]\s*"?)([^\s,;&"']+)/gi,
    replacement: "$1[REDACTED]",
  },
  {
    name: "bearer",
    pattern: /\bbearer\s+[^\s]+/gi,
    replacement: "Bearer [REDACTED]",
  },
] as const

export type WebSecServiceOptions = {
  readonly allowedHosts?: readonly string[]
}

export type WebSecCallOptions = {
  readonly signal?: AbortSignal
}

type Fetched = {
  readonly url: string
  readonly status: number
  readonly mimeType: string
  readonly byteCount: number
  readonly durationMs: number
  readonly requestHeaders: readonly string[]
  readonly responseHeaders: readonly string[]
  readonly body: string
  readonly redactions: readonly string[]
}

export function createWebSecService(options: WebSecServiceOptions = {}) {
  const records: WebSecRecord[] = []
  let loadedHosts: readonly string[] | undefined = options.allowedHosts

  async function hosts() {
    if (loadedHosts) return loadedHosts

    loadedHosts = await resolveHosts()

    return loadedHosts
  }

  async function capture(request: WebSecCaptureRequest, call?: WebSecCallOptions): Promise<WebSecDecision> {
    const url = new URL(request.url)

    if (!hostAllowed(url.hostname, await hosts())) return denied("SCOPE_DENIED")

    const fetched = await fetchRecord(url, call?.signal)

    if (!fetched) return denied("ADAPTER_ERROR")

    const record = buildRecord(fetched, "GET", "forwarded")

    records.unshift(record)

    if (records.length > MAX_RECORDS) records.pop()

    return decision(record, "ALLOWED")
  }

  async function replay(request: WebSecReplayRequest, call?: WebSecCallOptions): Promise<WebSecDecision> {
    const index = records.findIndex((record) => record.id === request.id)
    const current = records[index]

    if (!current) return denied("NOT_FOUND")

    const url = new URL(current.url)

    if (!hostAllowed(url.hostname, await hosts())) return denied("SCOPE_DENIED")

    const fetched = await fetchRecord(url, call?.signal)

    if (!fetched) return denied("ADAPTER_ERROR")

    const replayed: WebSecRecord = { ...buildRecord(fetched, current.method, "replayed"), id: current.id }

    records.splice(index, 1, replayed)

    return decision(replayed, "ALLOWED")
  }

  function drop(request: WebSecDropRequest): WebSecDecision {
    const index = records.findIndex((record) => record.id === request.id)
    const current = records[index]

    if (!current) return denied("NOT_FOUND")

    const dropped: WebSecRecord = { ...current, state: "dropped" }

    records.splice(index, 1, dropped)

    return decision(dropped, "DROPPED")
  }

  function record(request: WebSecRecordRequest): WebSecDecision {
    const url = new URL(request.url)
    const redacted = redactUrl(url)

    const requestHeaders = [
      "x-mago-websec: model",
      request.request_id ? `x-mago-websec-request: ${request.request_id}` : undefined,
      request.pane_id ? `x-mago-websec-pane: ${request.pane_id}` : undefined,
    ].filter((header): header is string => header !== undefined)

    const recorded: WebSecRecord = {
      id: request.id,
      method: request.method,
      url: redacted.url,
      status: request.status ?? 0,
      mime_type: "application/json",
      byte_count: new TextEncoder().encode(JSON.stringify(request)).byteLength,
      duration_ms: 0,
      source: "model",
      state: "forwarded",
      request_headers: requestHeaders,
      response_headers: ["x-mago-websec-event: evidence"],
      request_body: `method: ${request.method}`,
      response_body: `severity: ${request.severity ?? "info"}`,
      redactions: redacted.rules,
      occurred_at: request.occurred_at,
      scope_decision: "in_scope",
      policy_decision: "allowed",
      severity: request.severity,
      finding_id: request.finding_id,
      title: request.title,
      request_id: request.request_id,
      pane_id: request.pane_id,
      recorded_by: "native",
    }

    records.unshift(recorded)

    if (records.length > MAX_RECORDS) records.pop()

    return decision(recorded, "ALLOWED")
  }

  return {
    list: () => records.slice(),
    capture,
    replay,
    drop,
    record,
  }
}

async function resolveHosts(): Promise<readonly string[]> {
  const explicit = process.env.OPEN_MAGO_KIT_WEBSEC_ALLOWED_HOSTS ?? process.env.OPEN_MAGO_KIT_CAPTURE_ALLOWED_HOSTS

  if (explicit) return explicit.split(",").map((entry) => entry.trim().toLowerCase()).filter(Boolean)

  const path = process.env.OPEN_MAGO_KIT_WEBSEC_CONFIG ?? process.env.OPEN_MAGO_KIT_SIDECAR_CONFIG

  if (!path) return []

  const text = await readFile(path, "utf8").catch(() => undefined)

  if (text === undefined) return []

  const hosts: string[] = []
  let section = ""

  for (const raw of text.split("\n")) {
    const line = raw.trim()

    if (line.startsWith("[")) {
      section = line
      continue
    }

    if (section !== "[engagement.scope]") continue

    const match = line.match(/^hosts\s*=\s*\[(.*)\]\s*$/)
    const values = match?.[1]

    if (!values) continue

    hosts.push(
      ...values
        .split(",")
        .map((entry) => entry.trim().replace(/^["']|["']$/g, "").toLowerCase())
        .filter(Boolean),
    )
  }

  return hosts
}

async function fetchRecord(url: URL, signal: AbortSignal | undefined): Promise<Fetched | undefined> {
  const started = performance.now()
  const headers = { accept: "*/*", "user-agent": "mago-kit-websec" }

  try {
    const response = await send(url, headers, signal)
    const rawBody = response.body
    const body = redactBody(rawBody)
    const redactedUrl = redactUrl(url)

    const requestHeaders = redactHeaders([
      `host: ${url.host}`,
      ...Object.entries(headers).map(([name, value]) => `${name}: ${value}`),
    ])

    const responseHeaders = redactHeaders(
      Object.entries(response.headers).map(([name, value]) => `${name}: ${headerValue(value)}`),
    )

    const mimeType = headerValue(response.headers["content-type"]).split(";")[0] || "text/plain"

    return {
      url: redactedUrl.url,
      status: response.status,
      mimeType,
      byteCount: new TextEncoder().encode(rawBody).byteLength,
      durationMs: Math.max(0, Math.round(performance.now() - started)),
      requestHeaders: requestHeaders.lines,
      responseHeaders: responseHeaders.lines,
      body: body.body,
      redactions: [...new Set([...redactedUrl.rules, ...requestHeaders.rules, ...responseHeaders.rules, ...body.rules])],
    }
  } catch {
    return undefined
  }
}

function send(
  url: URL,
  headers: Readonly<Record<string, string>>,
  signal: AbortSignal | undefined,
): Promise<{ status: number; headers: Record<string, string | string[] | undefined>; body: string }> {
  return new Promise((resolve, reject) => {
    const transport = url.protocol === "https:" ? httpsRequest : httpRequest

    const outgoing = transport(url, { method: "GET", headers, signal }, (incoming) => {
      const chunks: Buffer[] = []

      incoming.on("data", (chunk: Buffer | string) => {
        const buffer = Buffer.from(chunk)
        const total = chunks.reduce((sum, item) => sum + item.byteLength, 0) + buffer.byteLength

        if (total > 1_048_576) {
          incoming.destroy()

          return
        }

        chunks.push(buffer)
      })
      incoming.once("error", reject)
      incoming.once("end", () => {
        resolve({
          status: incoming.statusCode ?? 0,
          headers: incoming.headers,
          body: Buffer.concat(chunks).toString("utf8"),
        })
      })
    })

    outgoing.once("error", reject)
    outgoing.end()
  })
}

function headerValue(value: string | string[] | undefined) {
  if (Array.isArray(value)) return value.join(", ")

  return value ?? ""
}

function redactUrl(url: URL) {
  const rules: string[] = []

  for (const key of [...url.searchParams.keys()]) {
    if (!WebSec.SENSITIVE_QUERY_KEYS.has(key.toLowerCase())) continue

    url.searchParams.set(key, "[REDACTED]")
    rules.push("query_string")
  }

  return { url: url.toString(), rules: [...new Set(rules)] }
}

function redactHeaders(lines: readonly string[]) {
  const rules = new Set<string>()

  const redacted = lines.map((line) => {
    const separator = line.indexOf(":")

    if (separator === -1) return line

    const name = line.slice(0, separator).toLowerCase()

    if (!SENSITIVE_HEADERS.has(name)) return line

    rules.add(name === "authorization" || name === "proxy-authorization" ? "authorization" : "credential")

    return `${line.slice(0, separator + 1)} [REDACTED]`
  })

  return { lines: redacted, rules: [...rules] }
}

function redactBody(value: string) {
  const rules = new Set<string>()
  let body = value.slice(0, MAX_BODY_BYTES)

  for (const rule of BODY_RULES) {
    const next = body.replace(rule.pattern, rule.replacement)

    if (next !== body) rules.add(rule.name)

    body = next
  }

  return { body, rules: [...rules] }
}

function buildRecord(fetched: Fetched, method: string, state: WebSecRecord["state"]): WebSecRecord {
  const suffix = randomUUID().replaceAll("-", "").slice(0, 12)

  return {
    id: `rec_${suffix}`,
    method,
    url: fetched.url,
    status: fetched.status,
    mime_type: fetched.mimeType,
    byte_count: fetched.byteCount,
    duration_ms: fetched.durationMs,
    source: "native",
    state,
    request_headers: fetched.requestHeaders,
    response_headers: fetched.responseHeaders,
    request_body: "",
    response_body: fetched.body,
    redactions: fetched.redactions,
    occurred_at: new Date().toISOString(),
    scope_decision: "in_scope",
    policy_decision: "allowed",
    recorded_by: "native",
  }
}

function decision(record: WebSecRecord, reason: "ALLOWED" | "DROPPED"): WebSecDecision {
  return {
    id: record.id,
    record_id: record.id,
    reason_code: reason,
    status: record.status,
    allowed: true,
    recorded_by: "native",
  }
}

function denied(reason: "SCOPE_DENIED" | "ADAPTER_ERROR" | "NOT_FOUND"): WebSecDecision {
  return {
    id: "",
    record_id: "",
    reason_code: reason,
    status: 0,
    allowed: false,
    recorded_by: "native",
  }
}

function hostAllowed(host: string, entries: readonly string[]) {
  return entries.some((entry) => {
    if (entry.startsWith("*.")) {
      const base = entry.slice(2)

      return host !== base && host.endsWith(`.${base}`)
    }

    return host === entry
  })
}
