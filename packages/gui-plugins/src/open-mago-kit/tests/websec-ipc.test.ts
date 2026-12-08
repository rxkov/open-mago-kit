/**
 * @file packages/gui-plugins/src/open-mago-kit/tests/websec-ipc.test.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { expect, test } from "bun:test"
import { createServer } from "node:http"
import type { AddressInfo } from "node:net"
import { createWebSecService } from "@open-mago-kit/mago-kit/websec/service"
import { WebSecIpc } from "../contract"
import { createWebSecMainIpc } from "../main"

async function withServer(run: (url: string) => Promise<void>) {
  const server = createServer((request, response) => {
    response.writeHead(200, { "content-type": "text/plain", "x-trace": "native" })
    response.end(`native:${request.method}:${request.url}`)
  })

  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve))

  // SAFETY: `listen(0, "127.0.0.1")` yields an `AddressInfo` on success.
  const { port } = server.address() as AddressInfo

  try {
    await run(`http://127.0.0.1:${port}`)
  } finally {
    server.close()
  }
}

test("WebSecIpc.capture stores real native HTTP evidence", async () => {
  await withServer(async (url) => {
    const ipc = createWebSecMainIpc(createWebSecService())
    const caller = { window: 1, signal: new AbortController().signal }

    expect(WebSecIpc.id).toBe("open-mago-kit.websec")
    expect(Object.keys(WebSecIpc.spec.methods)).toEqual(["reload", "capture", "replay", "drop", "forward", "send", "record", "start", "stop", "setIntercept"])

    const decision = await ipc.capture({ url: `${url}/probe?token=secret12345` }, caller)

    expect(decision).toMatchObject({
      allowed: true,
      reason_code: "ALLOWED",
      recorded_by: "native",
      status: 200,
    })

    const [record] = ipc.state().records

    expect(record).toBeDefined()
    expect(record!.url).not.toContain("secret12345")
    expect(record!.request_headers[0]).toMatch(/^host: 127\.0\.0\.1:\d+$/)
    expect(record!.response_headers).toContain("x-trace: native")
    expect(record!.response_body).toContain("native:GET:/probe")
    expect(record!.state).toBe("forwarded")
    expect(record!.redactions).toContain("query_string")
  })
})

test("WebSecIpc.replay and drop update native records", async () => {
  await withServer(async (url) => {
    const ipc = createWebSecMainIpc(createWebSecService())
    const caller = { window: 1, signal: new AbortController().signal }
    const captured = await ipc.capture({ url: `${url}/replay-target` }, caller)

    const replayed = await ipc.replay({ id: captured.id }, caller)

    expect(replayed).toMatchObject({
      allowed: true,
      reason_code: "ALLOWED",
      recorded_by: "native",
      status: 200,
    })
    expect(ipc.state().records[0]?.state).toBe("replayed")

    const dropped = await ipc.drop({ id: captured.id }, caller)

    expect(dropped).toMatchObject({ allowed: false, reason_code: "DROPPED", recorded_by: "native" })
    expect(ipc.state().records[0]?.state).toBe("dropped")
  })
})

test("WebSecIpc.capture reports adapter error when target unreachable", async () => {
  const ipc = createWebSecMainIpc(createWebSecService())
  const caller = { window: 1, signal: new AbortController().signal }

  const decision = await ipc.capture({ url: "http://127.0.0.1:9/probe" }, caller)

  expect(decision).toMatchObject({ allowed: false, reason_code: "ADAPTER_ERROR", recorded_by: "native" })
})

test("WebSecIpc.record stores model evidence", () => {
  const changed: number[] = []
  const ipc = createWebSecMainIpc(createWebSecService(), (window) => changed.push(window ?? 0))
  const caller = { window: 7, signal: new AbortController().signal }

  const evidence = {
    id: "websec_native_1",
    method: "POST" as const,
    url: "https://example.com/api?token=%5BREDACTED%5D",
    status: 201,
    severity: "low" as const,
    finding_id: "F-01",
    title: "Token visível na query",
    request_id: "req-1",
    pane_id: "pane-1",
    occurred_at: "2026-11-30T00:00:00.000Z",
  }

  const decision = ipc.record(evidence, caller)

  expect(decision).toMatchObject({
    id: evidence.id,
    record_id: evidence.id,
    reason_code: "ALLOWED",
    status: 201,
    allowed: true,
    recorded_by: "native",
  })
  expect(changed).toEqual([7])
  expect(ipc.state().records[0]).toMatchObject({
    id: evidence.id,
    method: "POST",
    url: evidence.url,
    status: 201,
    source: "model",
    state: "forwarded",
    occurred_at: evidence.occurred_at,
  })
  expect(ipc.state().records[0]?.request_headers).toContain("x-mago-websec: model")
  expect(ipc.state().records[0]?.response_body).toContain("severity: low")
  expect(ipc.state().records[0]).toMatchObject({
    severity: "low",
    finding_id: "F-01",
    title: "Token visível na query",
    request_id: "req-1",
    pane_id: "pane-1",
    recorded_by: "native",
  })
})
