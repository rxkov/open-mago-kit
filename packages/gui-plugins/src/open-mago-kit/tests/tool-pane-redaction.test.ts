/**
 * @file packages/gui-plugins/src/open-mago-kit/tests/tool-pane-redaction.test.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { describe, expect, test } from "bun:test"
import { dedupeToolPaneLogs, redactToolPaneLog } from "../tool-pane"
import { validToolPaneEvent } from "./fixtures/tool-pane"

describe("tool pane log stream", () => {
  test("redacts token-like logs before they reach the pane", () => {
    const result = redactToolPaneLog("Bearer demo-token-abcdef token=demo-token-123456")

    expect(result.message).not.toContain("demo-token")
    expect(result.rules).toContain("authorization")
    expect(result.rules).toContain("token")
    expect(result.secret_scan).toBe("redacted")
  })

  test("leaves clean logs unchanged", () => {
    const result = redactToolPaneLog("scan complete")

    expect(result.message).toBe("scan complete")
    expect(result.rules).toEqual([])
    expect(result.secret_scan).toBe("clean")
  })

  test("retains one identical log and links the duplicate by dedupe key", () => {
    const payload = { kind: "log", level: "info", message: "scan complete", source: "sidecar" }
    const first = validToolPaneEvent({ event_id: "evt_log00001", payload })

    const status = validToolPaneEvent({
      event_id: "evt_stat0001",
      lifecycle: "registered",
      payload: { kind: "status", state: "ready", message: "ready" },
    })

    const second = validToolPaneEvent({ event_id: "evt_log00002", payload })

    const result = dedupeToolPaneLogs([first, status, second])

    const retainedKey = result.retained[0]?.dedupe_key

    const linkedKey = result.links[0]?.dedupe_key

    expect(result.retained.map((event) => event.event_id)).toEqual(["evt_log00001", "evt_stat0001"])
    expect(retainedKey).toMatch(/^dup_[a-f0-9]{64}$/)
    expect(result.links).toHaveLength(1)
    expect(result.links[0]?.event_id).toBe("evt_log00002")

    if (retainedKey === undefined || linkedKey === undefined) throw new Error("expected dedupe keys")

    expect(linkedKey).toBe(retainedKey)
  })
})
