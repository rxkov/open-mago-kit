/**
 * @file packages/gui-plugins/src/open-mago-kit/websec-native.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import type {
  WebSecDropRequest,
  WebSecRecord,
  WebSecReplayRequest,
} from "@open-mago-kit/mago-kit/websec/contract"
import type { WebSecFinding, WebSecRequest } from "./websec"

/** View model consumed by the WebSec GUI (history/findings/payloads). */
export type WebSecView = {
  requests: readonly WebSecRequest[]
  findings: readonly WebSecFinding[]
  payloads: readonly string[]
}

/** Converts raw WebSec service records into GUI-ready requests/findings/payloads. */
export function webSecViewFromRecords(records: readonly WebSecRecord[]): WebSecView {
  const requests = records.map((record) => {
    const url = parseHttpUrl(record.url)

    return {
      id: record.id,
      method: record.method,
      host: url?.host ?? record.url,
      path: url ? `${url.pathname}${url.search}` : record.url,
      status: record.status,
      length: String(record.byte_count),
      mime: record.mime_type,
      time: `${record.duration_ms}ms`,
      source: record.source,
      state: record.state,
      requestHeaders: record.request_headers,
      responseHeaders: record.response_headers,
      requestBody: record.request_body,
      responseBody: record.response_body,
      native: {
        recordId: record.id,
        url: record.url,
        method: record.method,
      },
    }
  })

  const findings = records.flatMap((record) => {
    const findingID = record.finding_id

    if (!findingID || record.state === "dropped") return []

    const url = parseHttpUrl(record.url)

    return [
      {
        id: findingID,
        severity: record.severity ?? "info",
        title: record.title ?? findingID,
        path: url ? `${url.pathname}${url.search}` : record.url,
        tool: record.pane_id ? `pane:${record.pane_id}` : "websec",
      },
    ]
  })

  return { requests, findings, payloads: [] }
}

/** Builds a replay IPC request from a selected GUI row. */
export function webSecReplayRequest(request: WebSecRequest): WebSecReplayRequest | undefined {
  const recordId = request.native?.recordId

  if (!recordId) return undefined

  return { id: recordId }
}

/** Builds a drop IPC request from a selected GUI row. */
export function webSecDropRequest(request: WebSecRequest): WebSecDropRequest | undefined {
  const recordId = request.native?.recordId

  if (!recordId) return undefined

  return { id: recordId }
}

function parseHttpUrl(value: string): URL | undefined {
  try {
    const url = new URL(value)

    return url.protocol === "http:" || url.protocol === "https:" ? url : undefined
  } catch {
    return undefined
  }
}
