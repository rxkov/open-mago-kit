/**
 * @file packages/mago-kit/websec/service.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { randomUUID } from "node:crypto"
import { once } from "node:events"
import { createServer, request as httpRequest, type IncomingMessage, type ServerResponse } from "node:http"
import { request as httpsRequest } from "node:https"
import { TLSSocket } from "node:tls"
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs"
import os from "node:os"
import path from "node:path"
import { execFileSync } from "node:child_process"
import { WebSec } from "@opencode/schema/websec"
import type {
  WebSecCaptureRequest,
  WebSecDecision,
  WebSecDropRequest,
  WebSecRecord,
  WebSecRecordRequest,
  WebSecReplayRequest,
} from "./contract"

const MAX_BODY_BYTES = 64_000
const MAX_RECORDS = 500
const SENSITIVE_HEADERS = new Set([
  "authorization",
  "proxy-authorization",
  "cookie",
  "set-cookie",
  "x-api-key",
  "x-auth-token",
])

const BODY_RULES = [
  { name: "authorization", pattern: /\b(authorization|proxy-authorization)\s*:\s*[^\r\n]+/gi, replacement: "$1: [REDACTED]" },
  { name: "credential", pattern: /("?(?:password|passwd|secret|api[_-]?key|access[_-]?token|refresh[_-]?token|session[_-]?token)"?\s*[:=]\s*"?)([^\s,;&"']+)/gi, replacement: "$1[REDACTED]" },
  { name: "bearer", pattern: /\bbearer\s+[^\s]+/gi, replacement: "Bearer [REDACTED]" },
] as const

/** Options for creating a local WebSec proxy/capture service. */
export type WebSecServiceOptions = { readonly port?: number; readonly host?: string }
/** Per-call options propagated from IPC callers. */
export type WebSecCallOptions = { readonly signal?: AbortSignal }

type Pending = {
  record: WebSecRecord
  allow: () => void
  deny: () => void
}

/**
 * Creates the in-memory WebSec service used by the Open MAGO Kit desktop plugin.
 *
 * Features: local HTTP proxy, CONNECT MITM (local CA), intercept queue, capture/replay/drop/forward,
 * and raw repeater send. Evidence is redacted before storage.
 */
export function createWebSecService(_options: WebSecServiceOptions = {}) {
  const records: WebSecRecord[] = []
  const pending = new Map<string, Pending>()
  let intercept = false
  let server: ReturnType<typeof createServer> | undefined
  let listenHost = "127.0.0.1"
  let listenPort = 0
  const ca = ensureCa()

  function push(record: WebSecRecord) {
    const idx = records.findIndex((r) => r.id === record.id)
    if (idx >= 0) records[idx] = record
    else records.unshift(record)
    if (records.length > MAX_RECORDS) records.length = MAX_RECORDS
  }

  function status() {
    const addr = server?.address()
    const port = typeof addr === "object" && addr ? addr.port : listenPort
    return { running: !!server?.listening, host: listenHost, port, intercept, pending: pending.size, ca_cert_path: ca.certPath }
  }

  /** Starts the local proxy listener (idempotent). */
  async function start(input?: { port?: number; host?: string; intercept?: boolean }) {
    if (server?.listening) {
      if (typeof input?.intercept === "boolean") intercept = input.intercept
      return status()
    }
    listenHost = input?.host ?? "127.0.0.1"
    listenPort = input?.port ?? 8877
    intercept = input?.intercept ?? false
    server = createServer()
    server.on("request", onRequest)
    server.on("connect", onConnect)
    server.listen(listenPort, listenHost)
    await once(server, "listening")
    return status()
  }

  /** Stops the local proxy listener and releases pending intercepted requests. */
  async function stop() {
    intercept = false
    for (const item of pending.values()) item.allow()
    pending.clear()
    if (!server) return status()
    const s = server
    server = undefined
    await new Promise<void>((resolve) => s.close(() => resolve()))
    return status()
  }

  /** Enables/disables intercept mode; disabling forwards pending requests. */
  async function setIntercept(value: boolean) {
    intercept = value
    if (!value) {
      for (const item of pending.values()) item.allow()
      pending.clear()
    }
    return status()
  }

  /** Returns captured/replayed records in reverse chronological order. */
  function list() {
    return records.slice()
  }

  /** Stores a model-provided WebSec evidence record. */
  function record(request: WebSecRecordRequest): WebSecDecision {
    const url = redactUrl(new URL(request.url))
    const rec: WebSecRecord = {
      id: request.id,
      method: request.method,
      url: url.url,
      status: request.status ?? 0,
      mime_type: "application/json",
      byte_count: Buffer.byteLength(JSON.stringify(request)),
      duration_ms: 0,
      source: "model",
      state: "forwarded",
      request_headers: [`x-mago-websec: model`],
      response_headers: ["x-mago-websec-event: evidence"],
      request_body: `method: ${request.method}`,
      response_body: `severity: ${request.severity ?? "info"}`,
      redactions: url.rules,
      occurred_at: request.occurred_at,
      severity: request.severity,
      finding_id: request.finding_id,
      title: request.title,
      request_id: request.request_id,
      pane_id: request.pane_id,
      recorded_by: "native",
    }
    push(rec)
    return decision(rec, "ALLOWED")
  }

  /** Fetches a URL directly and stores a redacted capture record. */
  async function capture(request: WebSecCaptureRequest, call?: WebSecCallOptions): Promise<WebSecDecision> {
    const url = new URL(request.url)
    const fetched = await fetchDirect(url, "GET", [], "", call?.signal)
    if (!fetched) return denied("ADAPTER_ERROR")
    const rec = buildRecord(fetched, "GET", "forwarded", "capture")
    push(rec)
    return decision(rec, "ALLOWED")
  }

  /** Replays a stored request by id and updates its record with the new response. */
  async function replay(request: WebSecReplayRequest, call?: WebSecCallOptions): Promise<WebSecDecision> {
    const current = records.find((r) => r.id === request.id)
    if (!current) return denied("NOT_FOUND")
    const url = new URL(current.url)
    const headers = current.request_headers
      .map((line) => {
        const i = line.indexOf(":")
        if (i < 0) return undefined
        return [line.slice(0, i).trim().toLowerCase(), line.slice(i + 1).trim()] as const
      })
      .filter((x): x is readonly [string, string] => !!x && !["host", "content-length", "connection", "proxy-connection"].includes(x[0]))
    const fetched = await fetchDirect(url, current.method, headers.map(([k, v]) => `${k}: ${v}`), current.request_body, call?.signal)
    if (!fetched) return denied("ADAPTER_ERROR")
    const rec: WebSecRecord = { ...buildRecord(fetched, current.method, "replayed", "replay"), id: current.id }
    push(rec)
    return decision(rec, "ALLOWED")
  }

  /** Drops a pending intercepted request, or marks a stored record as dropped. */
  function drop(request: WebSecDropRequest): WebSecDecision {
    const p = pending.get(request.id)
    if (p) {
      pending.delete(request.id)
      const rec: WebSecRecord = { ...p.record, state: "dropped" }
      push(rec)
      p.deny()
      return decision(rec, "DROPPED")
    }
    const current = records.find((r) => r.id === request.id)
    if (!current) return denied("NOT_FOUND")
    const rec: WebSecRecord = { ...current, state: "dropped" }
    push(rec)
    return decision(rec, "DROPPED")
  }

  /** Forwards a pending intercepted request. */
  function forward(request: WebSecDropRequest): WebSecDecision {
    const p = pending.get(request.id)
    if (!p) return denied("NOT_FOUND")
    pending.delete(request.id)
    const rec: WebSecRecord = { ...p.record, state: "forwarded" }
    push(rec)
    p.allow()
    return decision(rec, "ALLOWED")
  }

  /** Sends a raw/edited HTTP request (repeater) and stores the redacted result. */
  async function send(request: { method: string; url: string; headers?: string[]; body?: string }, call?: WebSecCallOptions): Promise<WebSecDecision> {
    let url: URL
    try { url = new URL(request.url) } catch { return denied("ADAPTER_ERROR") }
    const method = (request.method || "GET").toUpperCase()
    const headers = (request.headers ?? []).map((line) => {
      const i = line.indexOf(":")
      if (i < 0) return undefined
      return [line.slice(0, i).trim().toLowerCase(), line.slice(i + 1).trim()] as const
    }).filter((x): x is readonly [string, string] => !!x && !["host", "content-length", "connection", "proxy-connection"].includes(x[0]))
    const reqBody = request.body ?? ""
    const fetched = await fetchDirect(url, method, headers.map(([k, v]) => `${k}: ${v}`), reqBody, call?.signal)
    if (!fetched) return denied("ADAPTER_ERROR")
    const rec: WebSecRecord = {
      ...buildRecord(fetched, method, "forwarded", "repeater"),
      request_headers: redactHeaders(headers.map(([k,v]) => `${k}: ${v}`)).lines,
      request_body: redactBody(reqBody).body,
    }
    push(rec)
    return decision(rec, "ALLOWED")
  }

  async function onRequest(req: IncomingMessage, res: ServerResponse) {
    const started = Date.now()
    const rawUrl = req.url ?? "/"
    const absolute = rawUrl.startsWith("http://") || rawUrl.startsWith("https://")
      ? rawUrl
      : `http://${req.headers.host ?? "127.0.0.1"}${rawUrl}`
    let url: URL
    try {
      url = new URL(absolute)
    } catch {
      res.statusCode = 400
      res.end("bad url")
      return
    }
    const body = await readBody(req)
    const reqHeaders = redactHeaders(Object.entries(req.headers).flatMap(([k, v]) => (Array.isArray(v) ? v.map((vv) => `${k}: ${vv}`) : v ? [`${k}: ${v}`] : [])))
    const reqBody = redactBody(body)
    const id = `req_${randomUUID().replaceAll("-", "").slice(0, 12)}`
    const base: WebSecRecord = {
      id,
      method: (req.method ?? "GET").toUpperCase(),
      url: redactUrl(url).url,
      status: 0,
      mime_type: "text/plain",
      byte_count: 0,
      duration_ms: 0,
      source: "proxy",
      state: intercept ? "pending" as any : "forwarded",
      request_headers: reqHeaders.lines,
      response_headers: [],
      request_body: reqBody.body,
      response_body: "",
      redactions: [...new Set([...redactUrl(url).rules, ...reqHeaders.rules, ...reqBody.rules])],
      occurred_at: new Date().toISOString(),
      recorded_by: "native",
    }

    if (intercept) {
      const rec: WebSecRecord = { ...base, state: "pending" as any }
      push(rec)
      const allowed = await waitDecision(id, rec)
      if (!allowed) {
        res.statusCode = 403
        res.setHeader("content-type", "text/plain; charset=utf-8")
        res.end("dropped by MAGO WebSec")
        return
      }
    } else {
      push(base)
    }

    const upstream = await sendUpstream(url, (req.method ?? "GET").toUpperCase(), req.headers, body)
    const resHeaders = redactHeaders(Object.entries(upstream.headers).flatMap(([k, v]) => (Array.isArray(v) ? v.map((vv) => `${k}: ${vv}`) : v ? [`${k}: ${v}`] : [])))
    const resBody = redactBody(upstream.body)
    const final: WebSecRecord = {
      ...base,
      state: "forwarded",
      status: upstream.status,
      mime_type: (headerValue(upstream.headers["content-type"]).split(";")[0] || "text/plain"),
      byte_count: Buffer.byteLength(upstream.body),
      duration_ms: Date.now() - started,
      response_headers: resHeaders.lines,
      response_body: resBody.body,
      redactions: [...new Set([...base.redactions, ...resHeaders.rules, ...resBody.rules])],
    }
    push(final)

    for (const [k, v] of Object.entries(upstream.headers)) {
      if (!v || k.toLowerCase() === "content-length" || k.toLowerCase() === "transfer-encoding" || k.toLowerCase() === "connection") continue
      res.setHeader(k, v as any)
    }
    res.statusCode = upstream.status
    res.end(upstream.body)
  }

  function onConnect(req: IncomingMessage, clientSocket: any, _head: Buffer) {
    const target = req.url ?? ""
    const [host, portStr] = target.split(":")
    const port = Number(portStr || 443)
    if (!host) { try { clientSocket.end("HTTP/1.1 400 Bad Request\r\n\r\n") } catch {}; return }

    // MITM HTTPS so traffic is inspectable (Burp/Caido-like). Requires clients to trust CA cert.
    try {
      clientSocket.write("HTTP/1.1 200 Connection Established\r\n\r\n")
    } catch {
      return
    }
    const leaf = leafForHost(host, ca)
    const tls = new TLSSocket(clientSocket, {
      isServer: true,
      key: leaf.key,
      cert: leaf.cert,
      ALPNProtocols: ["http/1.1"],
    })
    const chunks: Buffer[] = []
    let size = 0
    let done = false
    const finish = () => { if (done) return; done = true; try { tls.destroy() } catch {}; try { clientSocket.destroy() } catch {} }
    tls.on("error", finish)
    tls.on("data", (chunk: Buffer) => {
      if (done) return
      size += chunk.length
      if (size > MAX_BODY_BYTES * 2) { finish(); return }
      chunks.push(Buffer.from(chunk))
      const buf = Buffer.concat(chunks)
      const idx = buf.indexOf("\r\n\r\n")
      if (idx < 0) return
      const headerText = buf.slice(0, idx).toString("utf8")
      const bodyStart = idx + 4
      const lines = headerText.split("\r\n")
      const [method, pathName] = (lines[0] || "").split(" ")
      const headers: Record<string, string> = {}
      for (const line of lines.slice(1)) {
        const j = line.indexOf(":")
        if (j > 0) headers[line.slice(0, j).toLowerCase()] = line.slice(j + 1).trim()
      }
      const len = Number(headers["content-length"] || 0)
      if (buf.length < bodyStart + (Number.isFinite(len) ? len : 0)) return
      done = true
      const body = buf.slice(bodyStart, bodyStart + (Number.isFinite(len) ? len : 0)).toString("utf8")
      void handleMitmRequest({ host, port, method: (method || "GET").toUpperCase(), path: pathName || "/", headers, body, tls }).finally(finish)
    })
    tls.on("end", finish)
  }

  async function handleMitmRequest(input: { host: string; port: number; method: string; path: string; headers: Record<string, string>; body: string; tls: TLSSocket }) {
    const started = Date.now()
    const url = new URL(`https://${input.host}${input.path.startsWith("/") ? input.path : `/${input.path}`}`)
    const reqHeaders = redactHeaders(Object.entries(input.headers).map(([k, v]) => `${k}: ${v}`))
    const reqBody = redactBody(input.body)
    const id = `req_${randomUUID().replaceAll("-", "").slice(0, 12)}`
    const base: WebSecRecord = {
      id,
      method: input.method,
      url: redactUrl(url).url,
      status: 0,
      mime_type: "text/plain",
      byte_count: 0,
      duration_ms: 0,
      source: "proxy",
      state: intercept ? ("pending" as any) : "forwarded",
      request_headers: reqHeaders.lines,
      response_headers: [],
      request_body: reqBody.body,
      response_body: "",
      redactions: [...new Set([...redactUrl(url).rules, ...reqHeaders.rules, ...reqBody.rules])],
      occurred_at: new Date().toISOString(),
      recorded_by: "native",
    }
    if (intercept) {
      push({ ...base, state: "pending" as any })
      const allowed = await waitDecision(id, base)
      if (!allowed) {
        push({ ...base, state: "dropped" as any, status: 403, response_body: "dropped by MAGO WebSec" })
        writeHttpResponse(input.tls, 403, { "content-type": "text/plain; charset=utf-8" }, "dropped by MAGO WebSec")
        return
      }
    } else {
      push(base)
    }
    const upstream = await sendUpstream(url, input.method, input.headers as any, input.body).catch(() => undefined)
    if (!upstream) {
      push({ ...base, state: "dropped" as any, status: 502, response_body: "upstream error" })
      writeHttpResponse(input.tls, 502, { "content-type": "text/plain; charset=utf-8" }, "upstream error")
      return
    }
    const resHeaders = redactHeaders(Object.entries(upstream.headers).flatMap(([k, v]) => (Array.isArray(v) ? v.map((vv) => `${k}: ${vv}`) : v ? [`${k}: ${v}`] : [])))
    const resBody = redactBody(upstream.body)
    push({
      ...base,
      state: "forwarded",
      status: upstream.status,
      mime_type: (headerValue(upstream.headers["content-type"]).split(";")[0] || "text/plain"),
      byte_count: Buffer.byteLength(upstream.body),
      duration_ms: Date.now() - started,
      response_headers: resHeaders.lines,
      response_body: resBody.body,
      redactions: [...new Set([...base.redactions, ...resHeaders.rules, ...resBody.rules])],
    })
    const out: Record<string, string> = {}
    for (const [k, v] of Object.entries(upstream.headers)) {
      if (!v || ["content-length", "transfer-encoding", "connection"].includes(k.toLowerCase())) continue
      out[k] = Array.isArray(v) ? v.join(", ") : String(v)
    }
    writeHttpResponse(input.tls, upstream.status, out, upstream.body)
  }

  function waitDecision(id: string, record: WebSecRecord) {
    return new Promise<boolean>((resolve) => {
      const timer = setTimeout(() => {
        pending.delete(id)
        resolve(true) // fail-open: don't hang proxy forever
      }, 30000)
      pending.set(id, {
        record,
        allow: () => { clearTimeout(timer); resolve(true) },
        deny: () => { clearTimeout(timer); resolve(false) },
      })
    })
  }

  return { list, capture, replay, drop, forward, send, record, start, stop, status, setIntercept }
}

function decision(record: WebSecRecord, reason: "ALLOWED" | "DROPPED"): WebSecDecision {
  return { id: record.id, record_id: record.id, reason_code: reason, status: record.status, allowed: reason === "ALLOWED", recorded_by: "native" }
}

function denied(reason: "ADAPTER_ERROR" | "NOT_FOUND" | "TIMEOUT"): WebSecDecision {
  return { id: "", record_id: "", reason_code: reason, status: 0, allowed: false, recorded_by: "native" }
}

function readBody(req: IncomingMessage) {
  return new Promise<string>((resolve) => {
    const chunks: Buffer[] = []
    let size = 0
    req.on("data", (chunk: Buffer) => {
      size += chunk.length
      if (size <= MAX_BODY_BYTES) chunks.push(Buffer.from(chunk))
    })
    req.on("end", () => resolve(Buffer.concat(chunks).toString("utf8")))
    req.on("error", () => resolve(""))
  })
}

async function sendUpstream(url: URL, method: string, headers: IncomingMessage["headers"], body: string) {
  return new Promise<{ status: number; headers: Record<string, string | string[] | undefined>; body: string }>((resolve, reject) => {
    const transport = url.protocol === "https:" ? httpsRequest : httpRequest
    const out: Record<string, string | string[] | number | undefined> = {}
    for (const [k, v] of Object.entries(headers)) {
      const key = k.toLowerCase()
      if (["host", "connection", "proxy-connection", "content-length"].includes(key)) continue
      out[k] = v as any
    }
    out.host = url.host
    if (body) out["content-length"] = Buffer.byteLength(body)
    const req = transport(url, { method, headers: out as any }, (res) => {
      const chunks: Buffer[] = []
      let size = 0
      res.on("data", (chunk: Buffer) => {
        size += chunk.length
        if (size <= MAX_BODY_BYTES) chunks.push(Buffer.from(chunk))
      })
      res.on("end", () => resolve({ status: res.statusCode ?? 0, headers: res.headers, body: Buffer.concat(chunks).toString("utf8") }))
      res.on("error", reject)
    })
    req.on("error", reject)
    if (body) req.write(body)
    req.end()
  })
}

async function fetchDirect(url: URL, method: string, headerLines: string[], body: string, signal?: AbortSignal) {
  const headers: Record<string, string> = { "user-agent": "mago-kit-websec", accept: "*/*" }
  for (const line of headerLines) {
    const i = line.indexOf(":")
    if (i > 0) headers[line.slice(0, i).trim().toLowerCase()] = line.slice(i + 1).trim()
  }
  try {
    const started = Date.now()
    const res = await new Promise<{ status: number; headers: Record<string, string | string[] | undefined>; body: string }>((resolve, reject) => {
      const transport = url.protocol === "https:" ? httpsRequest : httpRequest
      const req = transport(url, { method, headers, signal }, (r) => {
        const chunks: Buffer[] = []
        let size = 0
        r.on("data", (c: Buffer) => { size += c.length; if (size <= MAX_BODY_BYTES) chunks.push(Buffer.from(c)) })
        r.on("end", () => resolve({ status: r.statusCode ?? 0, headers: r.headers, body: Buffer.concat(chunks).toString("utf8") }))
        r.on("error", reject)
      })
      req.on("error", reject)
      if (body) req.write(body)
      req.end()
    })
    const reqHeaders = redactHeaders([`host: ${url.host}`, ...Object.entries(headers).map(([k, v]) => `${k}: ${v}`)])
    const resHeaders = redactHeaders(Object.entries(res.headers).map(([k, v]) => `${k}: ${headerValue(v)}`))
    const reqBody = redactBody(body)
    const resBody = redactBody(res.body)
    return {
      url: redactUrl(url).url,
      status: res.status,
      mimeType: headerValue(res.headers["content-type"]).split(";")[0] || "text/plain",
      byteCount: Buffer.byteLength(res.body),
      durationMs: Date.now() - started,
      requestHeaders: reqHeaders.lines,
      responseHeaders: resHeaders.lines,
      body: resBody.body,
      requestBody: reqBody.body,
      redactions: [...new Set([...redactUrl(new URL(url.toString())).rules, ...reqHeaders.rules, ...resHeaders.rules, ...reqBody.rules, ...resBody.rules])],
    }
  } catch {
    return undefined
  }
}

function headerValue(value: string | string[] | undefined) {
  if (Array.isArray(value)) return value.join(", ")
  return value ?? ""
}

function writeHttpResponse(socket: TLSSocket, status: number, headers: Record<string, string>, body: string) {
  const reason = status === 200 ? "OK" : status === 403 ? "Forbidden" : status === 502 ? "Bad Gateway" : "OK"
  const lines = [`HTTP/1.1 ${status} ${reason}`]
  const h = { ...headers }
  h["content-length"] = String(Buffer.byteLength(body))
  h["connection"] = "close"
  for (const [k, v] of Object.entries(h)) lines.push(`${k}: ${v}`)
  try {
    socket.write(lines.join("\r\n") + "\r\n\r\n" + body)
  } catch {}
  try { socket.end() } catch {}
}

function ensureCa() {
  const dir = process.env.OPEN_MAGO_KIT_WEBSEC_CA_DIR ?? path.join(os.homedir(), ".open-mago-kit", "websec-ca")
  mkdirSync(dir, { recursive: true })
  const certPath = path.join(dir, "ca.crt")
  const keyPath = path.join(dir, "ca.key")
  if (existsSync(certPath) && existsSync(keyPath)) return { dir, certPath, keyPath, cert: readFileSync(certPath, "utf8"), key: readFileSync(keyPath, "utf8") }
  try {
    execFileSync("openssl", ["req", "-x509", "-newkey", "rsa:2048", "-sha256", "-days", "3650", "-nodes", "-subj", "/CN=Open MAGO Kit WebSec CA/O=OpenMAGOKit", "-keyout", keyPath, "-out", certPath], { stdio: "ignore" })
  } catch {
    // fallback: no openssl -> MITM disabled later? still return paths (empty) to avoid crash
    writeFileSync(certPath, "")
    writeFileSync(keyPath, "")
  }
  return { dir, certPath, keyPath, cert: readFileSync(certPath, "utf8"), key: readFileSync(keyPath, "utf8") }
}

function leafForHost(host: string, ca: { dir: string; cert: string; key: string }) {
  // cache in-memory; generate via openssl if available
  const safe = host.replace(/[^a-zA-Z0-9.-]/g, "_")
  const certPath = path.join(ca.dir, `leaf-${safe}.crt`)
  const keyPath = path.join(ca.dir, `leaf-${safe}.key`)
  if (existsSync(certPath) && existsSync(keyPath)) return { cert: readFileSync(certPath, "utf8"), key: readFileSync(keyPath, "utf8") }
  try {
    execFileSync("openssl", ["req", "-newkey", "rsa:2048", "-nodes", "-subj", `/CN=${host}`, "-keyout", keyPath, "-out", path.join(ca.dir, `leaf-${safe}.csr`)], { stdio: "ignore" })
    const ext = path.join(ca.dir, `leaf-${safe}.ext`)
    writeFileSync(ext, `subjectAltName=DNS:${host}\nextendedKeyUsage=serverAuth\n`)
    execFileSync("openssl", ["x509", "-req", "-in", path.join(ca.dir, `leaf-${safe}.csr`), "-CA", path.join(ca.dir, "ca.crt"), "-CAkey", path.join(ca.dir, "ca.key"), "-CAcreateserial", "-out", certPath, "-days", "825", "-sha256", "-extfile", ext], { stdio: "ignore" })
  } catch {
    // if cert gen fails, reuse CA (bad but avoids crash)
    return { cert: ca.cert, key: ca.key }
  }
  return { cert: readFileSync(certPath, "utf8"), key: readFileSync(keyPath, "utf8") }
}

function redactUrl(url: URL) {
  const rules: string[] = []
  for (const key of [...url.searchParams.keys()]) {
    if (!WebSec.SENSITIVE_QUERY_KEYS.has(key.toLowerCase())) continue
    url.searchParams.set(key, "[REDACTED]")
    rules.push("query_string")
  }
  return { url: url.toString(), rules }
}

function redactHeaders(lines: readonly string[]) {
  const rules = new Set<string>()
  const redacted = lines.map((line) => {
    const i = line.indexOf(":")
    if (i === -1) return line
    const name = line.slice(0, i).toLowerCase()
    if (!SENSITIVE_HEADERS.has(name)) return line
    rules.add(name === "authorization" || name === "proxy-authorization" ? "authorization" : "credential")
    return `${line.slice(0, i + 1)} [REDACTED]`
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

function buildRecord(fetched: any, method: string, state: WebSecRecord["state"], source: string): WebSecRecord {
  return {
    id: `req_${randomUUID().replaceAll("-", "").slice(0, 12)}`,
    method,
    url: fetched.url,
    status: fetched.status,
    mime_type: fetched.mimeType,
    byte_count: fetched.byteCount,
    duration_ms: fetched.durationMs,
    source,
    state,
    request_headers: fetched.requestHeaders,
    response_headers: fetched.responseHeaders,
    request_body: fetched.requestBody ?? "",
    response_body: fetched.body,
    redactions: fetched.redactions,
    occurred_at: new Date().toISOString(),
    recorded_by: "native",
  }
}
