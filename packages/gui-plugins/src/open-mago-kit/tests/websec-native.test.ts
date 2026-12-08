/**
 * @file packages/gui-plugins/src/open-mago-kit/tests/websec-native.test.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { describe, expect, test } from "bun:test"
import type { WebSecRecord } from "@open-mago-kit/mago-kit/websec/contract"
import { webSecDropRequest, webSecReplayRequest, webSecViewFromRecords } from "../websec-native"

function nativeRecord(): WebSecRecord {
  return {
    id: "rec_native1234",
    method: "POST",
    url: "https://mago.team/api/session?token=%5BREDACTED%5D",
    status: 201,
    mime_type: "application/json",
    byte_count: 256,
    duration_ms: 42,
    source: "native",
    state: "forwarded",
    request_headers: ["host: mago.team", "authorization: [REDACTED]"],
    response_headers: ["content-type: application/json", "set-cookie: [REDACTED]"],
    request_body: "",
    response_body: '{"session":"active"}',
    redactions: ["query_string", "authorization", "credential"],
    occurred_at: "2026-11-30T02:00:00Z",
    recorded_by: "native",
  }
}

function modelFindingRecord(state: WebSecRecord["state"] = "forwarded"): WebSecRecord {
  return {
    ...nativeRecord(),
    id: "websec_model_1",
    method: "GET",
    url: "https://lendaryskins.com/",
    status: 200,
    source: "model",
    state,
    severity: "medium",
    title: "Site principal sem CSP",
    finding_id: "F-01",
    request_id: "ls-root-no-csp",
    pane_id: "lendaryskins-recon-20261130",
    response_body: "severity: medium",
  }
}

describe("websec native view", () => {
  test("maps native HTTP records with real evidence", () => {
    const view = webSecViewFromRecords([nativeRecord()])

    expect(view.requests).toHaveLength(1)
    expect(view.requests[0]).toMatchObject({
      id: "rec_native1234",
      method: "POST",
      host: "mago.team",
      path: "/api/session?token=%5BREDACTED%5D",
      status: 201,
      length: "256",
      mime: "application/json",
      time: "42ms",
      source: "native",
      state: "forwarded",
      requestHeaders: ["host: mago.team", "authorization: [REDACTED]"],
      responseHeaders: ["content-type: application/json", "set-cookie: [REDACTED]"],
      responseBody: '{"session":"active"}',
    })
    expect(view.findings).toEqual([])
    expect(view.payloads).toEqual([])
  })

  test("builds replay and drop requests from native record ids", () => {
    const [request] = webSecViewFromRecords([nativeRecord()]).requests

    expect(webSecReplayRequest(request!)).toEqual({ id: "rec_native1234" })
    expect(webSecDropRequest(request!)).toEqual({ id: "rec_native1234" })
  })

  test("refuses to act on a request without a native record id", () => {
    expect(
      webSecReplayRequest({
        id: "req_local",
        method: "GET",
        host: "mago.team",
        path: "/",
        status: 200,
        length: "0",
        mime: "text/plain",
        time: "0ms",
        source: "fixture",
        state: "forwarded",
        requestHeaders: [],
        responseHeaders: [],
        requestBody: "",
        responseBody: "",
      }),
    ).toBeUndefined()
    expect(
      webSecDropRequest({
        id: "req_local",
        method: "GET",
        host: "mago.team",
        path: "/",
        status: 200,
        length: "0",
        mime: "text/plain",
        time: "0ms",
        source: "fixture",
        state: "forwarded",
        requestHeaders: [],
        responseHeaders: [],
        requestBody: "",
        responseBody: "",
      }),
    ).toBeUndefined()
  })

  test("maps recorded security evidence to native findings immediately", () => {
    const view = webSecViewFromRecords([nativeRecord(), modelFindingRecord()])

    expect(view.findings).toEqual([
      {
        id: "F-01",
        severity: "medium",
        title: "Site principal sem CSP",
        path: "/",
        tool: "pane:lendaryskins-recon-20261130",
      },
    ])
  })

  test("keeps findings only while their record is in scope and not dropped", () => {
    expect(webSecViewFromRecords([modelFindingRecord("dropped")]).findings).toEqual([])
    expect(webSecViewFromRecords([{ ...modelFindingRecord(), state: "dropped" as const }]).findings).toEqual([])
  })
})
