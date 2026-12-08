/**
 * @file packages/schema/src/workspace-event.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

export * as WorkspaceEvent from "./workspace-event.js"

import { Schema } from "effect"
import { Event } from "./event.js"
import { WorkspaceID } from "./workspace-id.js"

/** ConnectionStatus — documented for Open MAGO Kit API/type reference. */
export const ConnectionStatus = Schema.Struct({
  workspaceID: WorkspaceID,
  status: Schema.Literals(["connected", "connecting", "disconnected", "error"]),
}).annotate({ identifier: "WorkspaceEvent.ConnectionStatus" })
/** ConnectionStatus — documented for Open MAGO Kit API/type reference. */
export interface ConnectionStatus extends Schema.Schema.Type<typeof ConnectionStatus> {}

/** Ready — documented for Open MAGO Kit API/type reference. */
export const Ready = Event.ephemeral({
  type: "workspace.ready",
  schema: {
    name: Schema.String,
  },
})

/** Failed — documented for Open MAGO Kit API/type reference. */
export const Failed = Event.ephemeral({
  type: "workspace.failed",
  schema: {
    message: Schema.String,
  },
})

/** Status — documented for Open MAGO Kit API/type reference. */
export const Status = Event.ephemeral({
  type: "workspace.status",
  schema: ConnectionStatus.fields,
})

/** Definitions — documented for Open MAGO Kit API/type reference. */
export const Definitions = Event.inventory(Ready, Failed, Status)
