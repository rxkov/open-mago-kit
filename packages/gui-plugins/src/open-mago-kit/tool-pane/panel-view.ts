/**
 * @file packages/gui-plugins/src/open-mago-kit/tool-pane/panel-view.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { type ToolPaneEvent, type ToolPaneEventInput, validateToolPaneEvent } from "./contract"
import { redactToolPaneLog, type ToolPaneRedactedLog } from "./stream"

/** ToolPaneReloadStatus — documented for Open MAGO Kit API/type reference. */
export type ToolPaneReloadStatus = "pending" | "active" | "inactive"

/** ToolPanePanelStatus — documented for Open MAGO Kit API/type reference. */
export type ToolPanePanelStatus = "disabled" | "unavailable" | "idle" | "streaming" | "failed"

/** ToolPaneLogLine — documented for Open MAGO Kit API/type reference. */
export type ToolPaneLogLine = {
  event_id: string
  level: "debug" | "info" | "warn" | "error"
  source: string
} & ToolPaneRedactedLog

/** ToolPaneArtifactRef — documented for Open MAGO Kit API/type reference. */
export type ToolPaneArtifactRef = {
  artifact_id: string
  relative_path: string
  sha256: string
  byte_count: number
}

/** ToolPanePanelView — documented for Open MAGO Kit API/type reference. */
export type ToolPanePanelView = {
  status: ToolPanePanelStatus
  reloadAvailable: boolean
  eventCount: number
  latestAuditHash: string | undefined
  latestRedactionRules: readonly string[]
  failureReason: string | undefined
  logs: readonly ToolPaneLogLine[]
  artifacts: readonly ToolPaneArtifactRef[]
}

/** toolPaneEventsFromInput — documented for Open MAGO Kit API/type reference. */
export function toolPaneEventsFromInput<Input>(events: readonly Input[]): readonly ToolPaneEvent[] {
  return events.flatMap((event) => {
    if (!isToolPaneEventInput(event)) return []

    try {
      return [validateToolPaneEvent(event)]
    } catch {
      return []
    }
  })
}

/** toolPanePanelView — documented for Open MAGO Kit API/type reference. */
export function toolPanePanelView(input: {
  enabled: boolean
  reloadStatus: ToolPaneReloadStatus
  events: readonly ToolPaneEvent[]
}): ToolPanePanelView {
  const visibleEvents = input.enabled ? input.events : []
  const latest = visibleEvents.at(-1)

  const status: ToolPanePanelStatus = !input.enabled
    ? "disabled"
    : input.reloadStatus === "inactive"
      ? "unavailable"
      : latest?.lifecycle === "failed"
        ? "failed"
        : latest?.lifecycle === "streaming"
          ? "streaming"
          : "idle"

  return {
    status,
    reloadAvailable: input.enabled && input.reloadStatus === "active",
    eventCount: visibleEvents.length,
    latestAuditHash: latest?.sidecar_audit.audit_hash,
    latestRedactionRules: latest?.redaction.rules ?? [],
    failureReason: latest?.failure?.reason_code,
    logs: visibleEvents.flatMap((event) => {
      if (event.payload.kind !== "log" || event.redaction.secret_scan === "failed") return []

      const redacted = redactToolPaneLog(event.payload.message)

      return [
        {
          event_id: event.event_id,
          level: event.payload.level,
          source: event.payload.source,
          message: redacted.message,
          rules: [...new Set([...event.redaction.rules, ...redacted.rules])],
          secret_scan:
            event.redaction.secret_scan === "redacted" || redacted.secret_scan === "redacted"
              ? "redacted"
              : "clean",
        },
      ]
    }),
    artifacts: visibleEvents.flatMap((event) =>
      event.payload.kind === "artifact"
        ? [
            {
              artifact_id: event.payload.artifact_id,
              relative_path: event.payload.relative_path,
              sha256: event.payload.sha256,
              byte_count: event.payload.byte_count,
            },
          ]
        : [],
    ),
  }
}

function isToolPaneEventInput(value: unknown): value is ToolPaneEventInput {
  return Object(value) === value && !Array.isArray(value)
}
