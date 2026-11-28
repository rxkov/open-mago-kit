import type { ToolPaneEvent } from "./contract"

export type ToolPaneReloadStatus = "pending" | "active" | "inactive"

export type ToolPanePanelStatus = "disabled" | "unavailable" | "idle" | "streaming" | "failed"

export type ToolPanePanelView = {
  status: ToolPanePanelStatus
  reloadAvailable: boolean
  eventCount: number
  latestAuditHash: string | undefined
  latestRedactionRules: readonly string[]
  failureReason: string | undefined
}

export function toolPanePanelView(input: {
  enabled: boolean
  reloadStatus: ToolPaneReloadStatus
  events: readonly ToolPaneEvent[]
}): ToolPanePanelView {
  const latest = input.enabled ? input.events.at(-1) : undefined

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
    eventCount: input.enabled ? input.events.length : 0,
    latestAuditHash: latest?.sidecar_audit.audit_hash,
    latestRedactionRules: latest?.redaction.rules ?? [],
    failureReason: latest?.failure?.reason_code,
  }
}
