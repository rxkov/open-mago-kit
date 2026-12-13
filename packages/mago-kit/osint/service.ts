/**
 * @file packages/mago-kit/osint/service.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { spawn } from "node:child_process"
import { existsSync } from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"

const __dirname = path.dirname(fileURLToPath(import.meta.url))
import type { OsintCaptureRequest, OsintDecision, OsintDropRequest, OsintRecord, OsintRecordRequest } from "./contract"

const MAX_RECORDS = 500

const MODULES: Record<string, { module: string; category: string; mode: "passive" | "active" }> = {
  dns_deep: { module: "dns_deep", category: "domain", mode: "passive" },
  whois_osint: { module: "whois_osint", category: "domain", mode: "passive" },
  ip_osint: { module: "ip_osint", category: "network", mode: "passive" },
  subdomain_enum: { module: "subdomain_enum", category: "domain", mode: "passive" },
  cert_transparency: { module: "cert_transparency", category: "domain", mode: "passive" },
  header_audit: { module: "header_audit", category: "web", mode: "passive" },
  tls_probe: { module: "tls_probe", category: "web", mode: "passive" },
  httpx_probe: { module: "httpx_probe", category: "web", mode: "active" },
  nmap_quick: { module: "nmap_quick", category: "network", mode: "active" },
  threat_intel: { module: "threat_intel", category: "threat", mode: "passive" },
  osint_leak_scanner: { module: "osint_leak_scanner", category: "breach", mode: "passive" },
  email_osint: { module: "email_osint", category: "identity", mode: "passive" },
  dork_builder: { module: "dork_builder", category: "footprint", mode: "passive" },
  cloud_misconfig: { module: "cloud_misconfig", category: "cloud", mode: "active" },
}

/** Options for running local mago-kit OSINT modules. */
export type OsintServiceOptions = { readonly cwd?: string; readonly python?: string }

function id() {
  return `osint_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`
}

function findPyRoot() {
  const env = process.env.OPEN_MAGO_KIT_PY_ROOT
  if (env && existsSync(env)) return env
  const candidates = [
    path.resolve(process.cwd(), "packages/mago-kit-ui"),
    path.resolve(process.cwd(), "../mago-kit-ui"),
    path.resolve(__dirname, "../../mago-kit-ui"),
    path.resolve(__dirname, "../../../mago-kit-ui"),
  ]
  for (const c of candidates) if (existsSync(path.join(c, "src"))) return c
  return env ?? candidates[0]
}

/** Module metadata exposed to the GUI module picker. */
export type OsintModuleInfo = { id: string; name: string; description: string }

/**
 * Creates the in-memory OSINT service backed by the local `mago-kit-ui` Python CLI.
 *
 * Runs modules via `python3 -m mago.cli run ...`, captures output as records, and lists
 * available modules via `python3 -m mago.cli list`.
 */
export function createOsintService(options: OsintServiceOptions = {}) {
  const records: OsintRecord[] = []
  const cwd = options.cwd ?? findPyRoot()
  const python = options.python ?? process.env.OPEN_MAGO_KIT_PYTHON ?? "python3"
  let modulesCache: OsintModuleInfo[] | undefined

  function push(record: OsintRecord) {
    const idx = records.findIndex((r) => r.id === record.id)
    if (idx >= 0) records[idx] = record
    else records.unshift(record)
    if (records.length > MAX_RECORDS) records.length = MAX_RECORDS
  }

  /** Returns OSINT run/output records in reverse chronological order. */
  function list() {
    return records.slice()
  }

  /** Stores an externally provided OSINT evidence record. */
  function record(request: OsintRecordRequest): OsintDecision {
    const item: OsintRecord = {
      id: request.id,
      module: request.module,
      target: request.target,
      target_type: request.target_type,
      mode: request.mode,
      source: request.source,
      state: request.status,
      severity: request.severity,
      finding_id: request.finding_id,
      title: request.title,
      summary: request.summary,
      url: request.url,
      request_id: request.request_id,
      pane_id: request.pane_id,
      redactions: [],
      occurred_at: request.occurred_at,
      recorded_by: "native",
    }
    push(item)
    return { id: item.id, record_id: item.id, reason_code: "ALLOWED", allowed: true, recorded_by: "native" }
  }

  /** Executes a real mago-kit module and stores its output as records. */
  async function capture(request: OsintCaptureRequest): Promise<OsintDecision> {
    const mod = MODULES[request.module]
    const tool = (mod?.module ?? request.module ?? "").trim() || "whois_osint"
    const runId = id()
    const base: OsintRecord = {
      id: runId,
      module: tool,
      target: request.target,
      target_type: request.target_type,
      mode: mod?.mode ?? request.mode,
      source: request.source ?? "mago-kit-ui",
      state: "running",
      redactions: [],
      occurred_at: new Date().toISOString(),
      recorded_by: "native",
      summary: `Running ${tool}...`,
    }
    push(base)

    const args = ["-m", "mago.cli", "run", tool, request.target, ...((request.args ?? []).filter(Boolean))]
    const result = await runPython(python, args, cwd).catch((err: unknown) => ({
      code: 1,
      out: "",
      err: err instanceof Error ? err.message : String(err),
    }))

    const text = (result.out || result.err || "").trim().slice(0, 20000)
    const ok = result.code === 0
    let summary = (ok ? text.split("\n").find((l) => l.trim()) || "Completed" : `Failed: ${(result.err || result.out || "error").split("\n")[0]}`).slice(0, 300)
    let severity: OsintRecord["severity"] = ok ? "info" : "low"
    const jsonLine = text.split("\n").find((l) => l.startsWith("RESULT_JSON:"))
    if (jsonLine) {
      try {
        const parsed = JSON.parse(jsonLine.slice("RESULT_JSON:".length).trim())
        if (parsed?.status === "ok") summary = `${tool}: ok${parsed?.tier ? ` (${parsed.tier})` : ""}`
        if (parsed?.status && parsed.status !== "ok") { summary = `${tool}: ${parsed.status}`; severity = "medium" }
      } catch {}
    }
    const done: OsintRecord = {
      ...base,
      state: ok ? "completed" : "failed",
      summary,
      title: tool,
      severity,
      url: undefined,
    }
    push(done)
    if (text) {
      push({
        ...done,
        id: `${runId}_out`,
        finding_id: `${runId}_finding`,
        title: `${tool} output`,
        summary: text.slice(0, 800),
        occurred_at: new Date().toISOString(),
      })
    }
    return { id: done.id, record_id: done.id, reason_code: "ALLOWED", allowed: true, recorded_by: "native" }
  }

  /** Marks an OSINT record as cancelled. */
  function drop(request: OsintDropRequest): OsintDecision {
    const current = records.find((r) => r.id === request.id)
    if (!current) return { id: "", record_id: "", reason_code: "NOT_FOUND", allowed: false, recorded_by: "native" }
    push({ ...current, state: "cancelled" })
    return { id: current.id, record_id: current.id, reason_code: "DROPPED", allowed: true, recorded_by: "native" }
  }

  /** Lists available mago-kit modules from the local Python CLI. */
  async function modules(): Promise<OsintModuleInfo[]> {
    if (modulesCache) return modulesCache
    const result = await runPython(python, ["-m", "mago.cli", "list"], cwd).catch(() => ({ code: 1, out: "", err: "" }))
    const items = (result.out || "")
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean)
      .map((line) => {
        const [id, ...rest] = line.split(/\t+/)
        const name = (id || "").trim()
        const description = rest.join(" ").trim() || name
        return name ? { id: name, name, description } : undefined
      })
      .filter((x): x is OsintModuleInfo => !!x)
    modulesCache = items.length ? items : Object.keys(MODULES).map((id) => ({ id, name: id, description: MODULES[id].module }))
    return modulesCache
  }

  return { list, record, capture, drop, modules }
}

function runPython(cmd: string, args: string[], cwd: string) {
  return new Promise<{ code: number; out: string; err: string }>((resolve) => {
    const pyPath = [cwd, path.join(cwd, "src"), process.env.PYTHONPATH].filter(Boolean).join(":")
    const child = spawn(cmd, args, { cwd, env: { ...process.env, PYTHONPATH: pyPath } })
    let out = ""
    let err = ""
    const timer = setTimeout(() => {
      try { child.kill("SIGKILL") } catch {}
      resolve({ code: 124, out, err: (err + "\nTIMEOUT").trim() })
    }, 120000)
    child.stdout.on("data", (d) => { out += String(d); if (out.length > 40000) out = out.slice(0, 40000) + "\n...[truncated]" })
    child.stderr.on("data", (d) => { err += String(d); if (err.length > 20000) err = err.slice(0, 20000) + "\n...[truncated]" })
    child.on("error", (e) => { clearTimeout(timer); resolve({ code: 1, out, err: e.message }) })
    child.on("close", (code) => { clearTimeout(timer); resolve({ code: code ?? 1, out, err }) })
  })
}
