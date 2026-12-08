/**
 * @file packages/gui-plugins/src/open-mago-kit/tests/tool-pane-panel-view.test.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { describe, expect, test } from "bun:test"
import { toolPaneEvent, toolPaneHash, validToolPaneEvent } from "./fixtures/tool-pane"
import { toolPaneEventsFromInput, toolPanePanelView } from "../tool-pane"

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
      logs: [],
      artifacts: [],
    })
    expect(toolPanePanelView({ enabled: true, reloadStatus: "inactive", events: [event] })).toEqual({
      status: "unavailable",
      reloadAvailable: false,
      eventCount: 1,
      latestAuditHash: toolPaneHash,
      latestRedactionRules: ["token"],
      failureReason: undefined,
      logs: [
        {
          event_id: "evt_12345678",
          level: "info",
          source: "sidecar",
          message: "scan complete",
          rules: ["token"],
          secret_scan: "redacted",
        },
      ],
      artifacts: [],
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
      logs: [
        {
          event_id: "evt_12345678",
          level: "info",
          source: "sidecar",
          message: "scan complete",
          rules: ["token"],
          secret_scan: "redacted",
        },
      ],
      artifacts: [],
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
      logs: [
        {
          event_id: "evt_12345678",
          level: "info",
          source: "sidecar",
          message: "scan complete",
          rules: ["token"],
          secret_scan: "redacted",
        },
        {
          event_id: "evt_87654321",
          level: "info",
          source: "sidecar",
          message: "scan complete",
          rules: ["token"],
          secret_scan: "redacted",
        },
      ],
      artifacts: [],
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

  test("redacts logs before render and exposes artifact references only", () => {
    const log = validToolPaneEvent({
      event_id: "evt_render01",
      redaction: { applied: false, rules: [], secret_scan: "clean" },
      payload: {
        kind: "log",
        level: "info",
        message: "Bearer demo-token-abcdef token=demo-token-123456",
        source: "sidecar",
      },
    })

    const artifact = validToolPaneEvent({
      event_id: "evt_render02",
      payload: {
        kind: "artifact",
        artifact_id: "art_12345678",
        relative_path: "artifacts/proof.json",
        sha256: "b".repeat(64),
        byte_count: 2048,
      },
    })

    const view = toolPanePanelView({ enabled: true, reloadStatus: "active", events: [log, artifact] })

    expect(view.logs).toEqual([
      {
        event_id: "evt_render01",
        level: "info",
        source: "sidecar",
        message: "Bearer [REDACTED] token=[REDACTED]",
        rules: ["authorization", "token"],
        secret_scan: "redacted",
      },
    ])
    expect(view.artifacts).toEqual([
      {
        artifact_id: "art_12345678",
        relative_path: "artifacts/proof.json",
        sha256: "b".repeat(64),
        byte_count: 2048,
      },
    ])
    expect(JSON.stringify(view)).not.toContain("demo-token")
  })

  test("drops invalid sidecar events before they reach the view", () => {
    const invalid = toolPaneEvent({ schema_version: "2.0.0" })
    const events = toolPaneEventsFromInput([validToolPaneEvent(), invalid])

    expect(events.map((event) => event.event_id)).toEqual(["evt_12345678"])
  })
})
