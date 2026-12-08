/**
 * @file packages/cli/src/mago-kit/format.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { EOL } from "node:os"
import { toolPaneEnvelopeRefs, type ToolPaneEvent } from "@open-mago-kit/mago-kit/tool-pane"
import type { ToolPaneReplayDecision } from "@open-mago-kit/mago-kit/tool-pane/replay"

/** formatToolPaneList — documented for Open MAGO Kit API/type reference. */
export function formatToolPaneList(events: readonly ToolPaneEvent[]) {
  const rows = events.map((event) => {
    const refs = toolPaneEnvelopeRefs(event)
    return [refs.event_id, refs.pane_id, refs.session_id, refs.audit_id, refs.audit_hash].join("  ")
  })
  if (!rows.length) return "No tool panes"
  return ["EVENT_ID  PANE_ID  SESSION_ID  AUDIT_ID  AUDIT_HASH", ...rows].join(EOL)
}

/** formatToolPanePublish — documented for Open MAGO Kit API/type reference. */
export function formatToolPanePublish(events: readonly ToolPaneEvent[]) {
  return formatToolPaneList(events)
}

/** formatReplayDecision — documented for Open MAGO Kit API/type reference. */
export function formatReplayDecision(decision: ToolPaneReplayDecision) {
  return [
    `request_id: ${decision.request_id}`,
    `source_event_id: ${decision.source_event_id}`,
    `allowed: ${decision.allowed}`,
    `reason_code: ${decision.reason_code}`,
    `scope_decision: ${decision.scope_decision}`,
    `policy_decision: ${decision.policy_decision}`,
    `audit_id: ${decision.audit_id}`,
    `audit_hash: ${decision.audit_hash}`,
    `exec_path: ${decision.exec_path}`,
    `recorded_by: ${decision.recorded_by}`,
  ].join(EOL)
}
