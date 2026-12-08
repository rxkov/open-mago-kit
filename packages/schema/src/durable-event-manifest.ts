/**
 * @file packages/schema/src/durable-event-manifest.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

export * as DurableEventManifest from "./durable-event-manifest.js"

import { Event } from "./event.js"
import { Worktree } from "./worktree.js"
import { SessionEvent } from "./session-event.js"

/** Durable — documented for Open MAGO Kit API/type reference. */
export const Durable = Event.durableMap([...SessionEvent.DurableDefinitions, Worktree.Event.Resolved])
