/**
 * @file packages/schema/src/worktree-event.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

export * as WorktreeEvent from "./worktree-event.js"

import { Schema } from "effect"
import { optional } from "./schema.js"
import { Event } from "./event.js"

/** Ready — documented for Open MAGO Kit API/type reference. */
export const Ready = Event.ephemeral({
  type: "worktree.ready",
  schema: {
    name: Schema.String,
    branch: optional(Schema.String),
  },
})

/** Failed — documented for Open MAGO Kit API/type reference. */
export const Failed = Event.ephemeral({
  type: "worktree.failed",
  schema: {
    message: Schema.String,
  },
})

/** Definitions — documented for Open MAGO Kit API/type reference. */
export const Definitions = Event.inventory(Ready, Failed)
