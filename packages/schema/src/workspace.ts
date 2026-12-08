/**
 * @file packages/schema/src/workspace.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

export * as Workspace from "./workspace.js"

import { Schema } from "effect"
import { WorkspaceEvent } from "./workspace-event.js"
import { WorkspaceID } from "./workspace-id.js"

/** ID — documented for Open MAGO Kit API/type reference. */
export const ID = WorkspaceID
/** ID — documented for Open MAGO Kit API/type reference. */
export type ID = WorkspaceID

/** DestroyResult — documented for Open MAGO Kit API/type reference. */
export const DestroyResult = Schema.Struct({
  destroyed: Schema.Boolean.annotate({
    description: "True when this request transitioned the workspace from existing to destroyed.",
  }),
}).annotate({
  identifier: "WorkspaceDestroyResult",
  description: "Reports whether this request destroyed an existing workspace.",
})
/** DestroyResult — documented for Open MAGO Kit API/type reference. */
export interface DestroyResult extends Schema.Schema.Type<typeof DestroyResult> {}

/** Event — documented for Open MAGO Kit API/type reference. */
export const Event = WorkspaceEvent
