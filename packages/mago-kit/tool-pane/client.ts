import { type ToolPaneEvent, type ToolPaneEventInput, validateToolPaneEvent } from "./contract"

export type ToolPaneEnvelopeRefs = {
  event_id: string
  pane_id: string
  session_id: string
  panel_ref: string
  session_ref: string
  event_ref: string
  audit_id: string
  audit_hash: string
  audit_ref: string
  prior_hash: string | undefined
  sequence: number
}

export type ToolPaneEnvelopeClient = {
  dispatch(input: ToolPaneEventInput): ToolPaneEvent
  refs(input: ToolPaneEventInput): ToolPaneEnvelopeRefs
}

export function toolPaneEnvelopeRefs(event: ToolPaneEvent): ToolPaneEnvelopeRefs {
  return {
    event_id: event.event_id,
    pane_id: event.pane_id,
    session_id: event.session_id,
    panel_ref: event.panel_ref,
    session_ref: event.session_ref,
    event_ref: `${event.event_id}:${event.sidecar_audit.sequence}`,
    audit_id: event.sidecar_audit.audit_id,
    audit_hash: event.sidecar_audit.audit_hash,
    audit_ref: `${event.sidecar_audit.audit_id}:${event.sidecar_audit.audit_hash}`,
    prior_hash: event.sidecar_audit.prior_hash,
    sequence: event.sidecar_audit.sequence,
  }
}

export function createToolPaneEnvelopeClient(dispatch: (event: ToolPaneEvent) => void): ToolPaneEnvelopeClient {
  return {
    dispatch(input) {
      const event = validateToolPaneEvent(input)

      dispatch(event)

      return event
    },
    refs(input) {
      return toolPaneEnvelopeRefs(validateToolPaneEvent(input))
    },
  }
}
