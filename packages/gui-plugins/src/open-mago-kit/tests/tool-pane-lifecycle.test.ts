/**
 * @file packages/gui-plugins/src/open-mago-kit/tests/tool-pane-lifecycle.test.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { describe, expect, test } from "bun:test"
import { applyToolPaneEvent, createToolPaneStream } from "../tool-pane"
import { toolPaneHash, validToolPaneEvent } from "./fixtures/tool-pane"

describe("tool pane lifecycle stream", () => {
  test("drops duplicate event IDs and keeps one audit hash per transition", () => {
    const attached = validToolPaneEvent({ event_id: "evt_attach01", lifecycle: "attached" })
    const started = validToolPaneEvent({ event_id: "evt_start001", lifecycle: "started" })
    const streaming = validToolPaneEvent({ event_id: "evt_stream01", lifecycle: "streaming" })

    let state = createToolPaneStream()
    state = applyToolPaneEvent(state, attached)
    state = applyToolPaneEvent(state, started)
    state = applyToolPaneEvent(state, streaming)
    state = applyToolPaneEvent(state, streaming)

    expect(state.lifecycle).toBe("streaming")
    expect(state.retained.map((event) => event.event_id)).toEqual(["evt_attach01", "evt_start001", "evt_stream01"])
    expect(state.audit_hashes).toEqual([toolPaneHash, toolPaneHash, toolPaneHash])
    expect(state.dedupe_count).toBe(1)
  })

  test("ignores late events after detach", () => {
    let state = createToolPaneStream()
    state = applyToolPaneEvent(
      state,
      validToolPaneEvent({ event_id: "evt_attach02", lifecycle: "attached" }),
    )
    state = applyToolPaneEvent(
      state,
      validToolPaneEvent({ event_id: "evt_detach01", lifecycle: "detached" }),
    )

    const retained = state.retained
    const auditHashes = state.audit_hashes

    state = applyToolPaneEvent(
      state,
      validToolPaneEvent({ event_id: "evt_late0001", lifecycle: "streaming" }),
    )

    expect(state.lifecycle).toBe("detached")
    expect(state.retained).toBe(retained)
    expect(state.audit_hashes).toBe(auditHashes)
    expect(state.dropped_late_count).toBe(1)
  })

  test("keeps the reason code on failed events", () => {
    let state = createToolPaneStream()
    state = applyToolPaneEvent(
      state,
      validToolPaneEvent({ event_id: "evt_attach03", lifecycle: "attached" }),
    )
    state = applyToolPaneEvent(
      state,
      validToolPaneEvent({
        event_id: "evt_failed01",
        lifecycle: "failed",
        failure: { reason_code: "ADAPTER_ERROR", message: "adapter stopped" },
      }),
    )

    expect(state.lifecycle).toBe("failed")
    expect(state.failure?.reason_code).toBe("ADAPTER_ERROR")
    expect(state.retained.at(-1)?.failure?.reason_code).toBe("ADAPTER_ERROR")
  })
})
