/**
 * @file packages/gui-plugins/src/open-mago-kit/tests/tool-pane-events-client.test.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { describe, expect, test } from "bun:test"
import { chmod } from "node:fs/promises"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { createSidecarToolPaneEventsClient } from "@open-mago-kit/mago-kit/tool-pane/events-client"

describe("sidecar tool-pane events client", () => {
  test("reads validated events from the sidecar list command", async () => {
    const keys = [
      "OPEN_MAGO_KIT_SIDECAR",
      "OPEN_MAGO_KIT_SIDECAR_EVENTS_ARGS",
      "OPEN_MAGO_KIT_SIDECAR_CONFIG",
      "OPEN_MAGO_KIT_SIDECAR_DB",
    ] as const

    const previous = new Map(keys.map((key) => [key, process.env[key]]))

    try {
      const script = join(tmpdir(), `mk-websec-${crypto.randomUUID()}.sh`)

      await Bun.write(script, "#!/bin/sh\nprintf '%s' '{\"events\":[{\"event_id\":\"evt_http1234\"}]}'\n")
      await chmod(script, 0o755)
      process.env.OPEN_MAGO_KIT_SIDECAR = script
      process.env.OPEN_MAGO_KIT_SIDECAR_EVENTS_ARGS = "[]"

      const events = await createSidecarToolPaneEventsClient().reload()

      expect(events).toEqual([{ event_id: "evt_http1234" }])
    } finally {
      for (const key of keys) {
        const value = previous.get(key)

        if (value === undefined) delete process.env[key]
        else process.env[key] = value
      }
    }
  })
})
