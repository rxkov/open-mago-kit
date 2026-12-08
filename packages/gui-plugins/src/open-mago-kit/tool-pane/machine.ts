/**
 * @file packages/gui-plugins/src/open-mago-kit/tool-pane/machine.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import type { ToolPaneEvent } from "./contract"

/** ToolPaneStreamState — documented for Open MAGO Kit API/type reference. */
export type ToolPaneStreamState = {
  lifecycle: ToolPaneEvent["lifecycle"]
  pane_id: string | undefined
  retained: readonly ToolPaneEvent[]
  audit_hashes: readonly string[]
  seen_event_ids: readonly string[]
  dedupe_count: number
  dropped_late_count: number
  failure: ToolPaneEvent["failure"]
}

/** createToolPaneStream — documented for Open MAGO Kit API/type reference. */
export function createToolPaneStream(): ToolPaneStreamState {
  return {
    lifecycle: "registered",
    pane_id: undefined,
    retained: [],
    audit_hashes: [],
    seen_event_ids: [],
    dedupe_count: 0,
    dropped_late_count: 0,
    failure: undefined,
  }
}

/** applyToolPaneEvent — documented for Open MAGO Kit API/type reference. */
export function applyToolPaneEvent(state: ToolPaneStreamState, event: ToolPaneEvent): ToolPaneStreamState {
  if (state.lifecycle === "detached" || state.lifecycle === "failed") {
    return { ...state, dropped_late_count: state.dropped_late_count + 1 }
  }

  if (state.seen_event_ids.includes(event.event_id)) {
    return { ...state, dedupe_count: state.dedupe_count + 1 }
  }

  return {
    ...state,
    lifecycle: event.lifecycle,
    pane_id: state.pane_id ?? event.pane_id,
    retained: [...state.retained, event],
    audit_hashes: [...state.audit_hashes, event.sidecar_audit.audit_hash],
    seen_event_ids: [...state.seen_event_ids, event.event_id],
    failure: event.failure ?? state.failure,
  }
}
