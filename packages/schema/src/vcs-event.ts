/**
 * @file packages/schema/src/vcs-event.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

export * as VcsEvent from "./vcs-event.js"

import { Schema } from "effect"
import { optional } from "./schema.js"
import { Event } from "./event.js"

/** BranchUpdated — documented for Open MAGO Kit API/type reference. */
export const BranchUpdated = Event.ephemeral({
  type: "vcs.branch.updated",
  schema: {
    branch: optional(Schema.String),
  },
})

/** Definitions — documented for Open MAGO Kit API/type reference. */
export const Definitions = Event.inventory(BranchUpdated)
