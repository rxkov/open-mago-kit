/**
 * @file packages/mago-kit/tool-pane/sidecar-capture-gate.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { buildToolPaneCaptureEvent, type ToolPaneCaptureDecision, type ToolPaneCaptureGate } from "./capture"
import { TOOL_PANE_REDACTION_RULES, ToolPaneContractError } from "./contract"
import { sha256Hex } from "./hash"
import { createSidecarToolPanePublishClient, type ToolPanePublishClient } from "./publish-client"

const SENSITIVE_QUERY_KEYS = new Set([
  "api_key",
  "apikey",
  "auth",
  "authorization",
  "access_token",
  "key",
  "password",
  "secret",
  "session",
  "sessionid",
  "token",
])

/** createSidecarCaptureGate — documented for Open MAGO Kit API/type reference. */
export function createSidecarCaptureGate(
  publish: ToolPanePublishClient = createSidecarToolPanePublishClient(),
): ToolPaneCaptureGate {
  let priorHash = `sha256:${"0".repeat(64)}`
  let sequence = 0

  return async (request, options) => {
    const url = new URL(request.url)
    const host = url.hostname.toLowerCase()


    const started = performance.now()

    let currentUrl = url
    let response!: Response

    try {
      for (let redirectCount = 0; redirectCount < 5; redirectCount++) {
        response = await fetch(currentUrl, { signal: options?.signal, redirect: "manual" })

        if (response.status < 300 || response.status >= 400) break

        const location = response.headers.get("location")

        if (!location) break

        const nextUrl = new URL(location, currentUrl)
        currentUrl = nextUrl
      }
    } catch {
      return denied("ADAPTER_ERROR")
    }

    const contentLength = Number(response.headers.get("content-length") ?? "0")

    if (Number.isFinite(contentLength) && contentLength > 5 * 1024 * 1024) {
      return denied("ADAPTER_ERROR")
    }

    const bytes = await response.arrayBuffer()
    const byteCount = Math.min(bytes.byteLength, 1_048_576)
    const durationMs = Math.max(0, Math.round(performance.now() - started))
    const { redactedUrl, rules } = redactUrl(currentUrl)
    const suffix = crypto.randomUUID().replaceAll("-", "").slice(0, 12)

    sequence += 1

    const event = buildToolPaneCaptureEvent({
      priorHash,
      sequence,
      redactedUrl,
      status: response.status,
      mimeType: response.headers.get("content-type")?.split(";")[0] || "text/plain",
      byteCount,
      durationMs,
      suffix,
      paneId: "pane_websec",
      sessionId: "ses_websec01",
      authorizationRef: `auth_${sha256Hex(host).slice(0, 32)}`,
      targetRef: `tgt_${sha256Hex(host).slice(0, 32)}`,
      redactionRules: rules,
    })

    priorHash = event.sidecar_audit.audit_hash

    const result = await publish.publish([event], options?.signal)

    if (result.stored !== 1) throw new ToolPaneContractError("SCHEMA_MISMATCH", "sidecar did not store the capture event")

        const payload = event.payload

    if (payload.kind !== "http_request")
 throw new ToolPaneContractError("SCHEMA_MISMATCH", "capture payload is invalid")

    return {
      request_id: payload.request_id,
      event_id: event.event_id,
      status: payload.status,
      mime_type: payload.mime_type,
      byte_count: payload.byte_count,
      duration_ms: payload.duration_ms,
      allowed: true,
      stored: true,
      reason_code: "ALLOWED",
      scope_decision: "in_scope",
      policy_decision: "allowed",
      audit_id: event.sidecar_audit.audit_id,
      audit_hash: event.sidecar_audit.audit_hash,
      recorded_by: "sidecar",
    }
  }
}

function denied(
  reason_code: "ADAPTER_ERROR",
): ToolPaneCaptureDecision {
  return {
    request_id: "",
    event_id: "",
    status: 0,
    mime_type: "text/plain",
    byte_count: 0,
    duration_ms: 0,
    allowed: false,
    stored: false,
    reason_code,
    scope_decision: "in_scope",
    policy_decision: "allowed",
    audit_id: "",
    audit_hash: "",
    recorded_by: "sidecar",
  }
}

function redactUrl(url: URL) {
  let applied = false

  for (const key of [...url.searchParams.keys()]) {
    if (!SENSITIVE_QUERY_KEYS.has(key.toLowerCase())) continue

    url.searchParams.set(key, "[REDACTED]")
    applied = true
  }

  const rules: readonly (typeof TOOL_PANE_REDACTION_RULES)[number][] = applied ? ["query_string"] : []

  return { redactedUrl: url.toString(), rules }
}

