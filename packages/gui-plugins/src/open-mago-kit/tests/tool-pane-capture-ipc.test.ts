/**
 * @file packages/gui-plugins/src/open-mago-kit/tests/tool-pane-capture-ipc.test.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { expect, test } from "bun:test"
import { createServer } from "node:http"
import type { AddressInfo } from "node:net"
import { ToolPaneIpc } from "../contract"
import { createMainIpc } from "../main"

test("ToolPaneIpc.capture publishes a redacted WebSec event through the sidecar boundary", async () => {
  const eventsScript = `process.stdout.write(JSON.stringify({ events: [] }))`

  const publishScript = `
const chunks = []
for await (const chunk of process.stdin) chunks.push(chunk)
const payload = JSON.parse(Buffer.concat(chunks).toString())
require("node:fs").writeFileSync(process.env.OPEN_MAGO_KIT_CAPTURE_TEST_OUT, JSON.stringify(payload))
process.stdout.write(JSON.stringify({
  stored: payload.events.length,
  event_ids: payload.events.map((event) => event.event_id),
}))
`

  const keys = [
    "OPEN_MAGO_KIT_SIDECAR",
    "OPEN_MAGO_KIT_SIDECAR_CAPTURE_ARGS",
    "OPEN_MAGO_KIT_SIDECAR_EVENTS_ARGS",
    "OPEN_MAGO_KIT_SIDECAR_PUBLISH_ARGS",
    "OPEN_MAGO_KIT_SIDECAR_CONFIG",
    "OPEN_MAGO_KIT_SIDECAR_DB",
    "OPEN_MAGO_KIT_CAPTURE_ALLOWED_HOSTS",
    "OPEN_MAGO_KIT_CAPTURE_TEST_OUT",
  ] as const

  const previous = new Map(keys.map((key) => [key, process.env[key]]))

  const server = createServer((request, response) => {
    if (request.method === "OPTIONS") {
      response.writeHead(204, { "access-control-allow-origin": "*" })
      response.end()

      return
    }

    response.writeHead(201, { "access-control-allow-origin": "*", "content-type": "text/html" })
    response.end("ok")
  })

  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve))

  // SAFETY: `listen(0, "127.0.0.1")` yields an `AddressInfo` on success.
  const { port } = server.address() as AddressInfo

  const output = `/tmp/open-mago-kit-capture-${crypto.randomUUID()}.json`

  try {
    process.env.OPEN_MAGO_KIT_SIDECAR = process.execPath
    process.env.OPEN_MAGO_KIT_SIDECAR_EVENTS_ARGS = JSON.stringify(["-e", eventsScript])
    process.env.OPEN_MAGO_KIT_SIDECAR_PUBLISH_ARGS = JSON.stringify(["-e", publishScript])
    process.env.OPEN_MAGO_KIT_SIDECAR_CONFIG = "/tmp/open-mago-kit-capture.toml"
    process.env.OPEN_MAGO_KIT_SIDECAR_DB = "/tmp/open-mago-kit-capture.sqlite3"
    process.env.OPEN_MAGO_KIT_CAPTURE_ALLOWED_HOSTS = "127.0.0.1"
    process.env.OPEN_MAGO_KIT_CAPTURE_TEST_OUT = output

    const ipc = createMainIpc()

    expect(ToolPaneIpc.id).toBe("open-mago-kit.tool-pane")
    expect(Object.keys(ToolPaneIpc.spec.methods)).toContain("capture")

    const caller = { window: 1, signal: new AbortController().signal }

    const decision = await ipc.capture(
      { url: `http://127.0.0.1:${port}/path?token=secret12345` },
      caller,
    )

    expect(decision.reason_code).toBe("ALLOWED")
    expect(decision.allowed).toBe(true)
    expect(decision.stored).toBe(true)
    expect(decision.status).toBe(201)
    expect(decision.recorded_by).toBe("sidecar")

    const published = await Bun.file(output).json()
    const event = published.events[0]

    expect(event.payload.kind).toBe("http_request")
    expect(event.payload.status).toBe(201)
    expect(event.payload.url).not.toContain("secret12345")
    expect(event.redaction.rules).toContain("query_string")
  } finally {
    server.close()

    for (const key of keys) {
      const value = previous.get(key)

      if (value === undefined) delete process.env[key]
      else process.env[key] = value
    }
  }
})
