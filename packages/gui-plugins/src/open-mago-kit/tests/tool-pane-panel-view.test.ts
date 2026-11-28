import { describe, expect, test } from "bun:test"
import { toolPaneHash, validToolPaneEvent } from "./fixtures/tool-pane"
import { toolPanePanelView } from "../tool-pane"

describe("open-mago-kit tool pane panel view", () => {
  test("reports disabled and unavailable states without exposing events", () => {
    const event = validToolPaneEvent()

    expect(toolPanePanelView({ enabled: false, reloadStatus: "active", events: [event] })).toEqual({
      status: "disabled",
      reloadAvailable: false,
      eventCount: 0,
      latestAuditHash: undefined,
      latestRedactionRules: [],
      failureReason: undefined,
    })
    expect(toolPanePanelView({ enabled: true, reloadStatus: "inactive", events: [event] })).toEqual({
      status: "unavailable",
      reloadAvailable: false,
      eventCount: 1,
      latestAuditHash: toolPaneHash,
      latestRedactionRules: ["token"],
      failureReason: undefined,
    })
  })

  test("derives streaming failure and idle states from retained events", () => {
    const event = validToolPaneEvent()

    expect(toolPanePanelView({ enabled: true, reloadStatus: "active", events: [event] })).toEqual({
      status: "streaming",
      reloadAvailable: true,
      eventCount: 1,
      latestAuditHash: toolPaneHash,
      latestRedactionRules: ["token"],
      failureReason: undefined,
    })
    expect(
      toolPanePanelView({
        enabled: true,
        reloadStatus: "pending",
        events: [
          event,
          validToolPaneEvent({
            event_id: "evt_87654321",
            lifecycle: "failed",
            failure: { reason_code: "ADAPTER_ERROR", message: "adapter failed" },
          }),
        ],
      }),
    ).toEqual({
      status: "failed",
      reloadAvailable: false,
      eventCount: 2,
      latestAuditHash: toolPaneHash,
      latestRedactionRules: ["token"],
      failureReason: "ADAPTER_ERROR",
    })
    expect(
      toolPanePanelView({
        enabled: true,
        reloadStatus: "active",
        events: [validToolPaneEvent({ lifecycle: "registered" })],
      }).status,
    ).toBe("idle")
    expect(toolPanePanelView({ enabled: true, reloadStatus: "active", events: [] }).status).toBe("idle")
  })
})
