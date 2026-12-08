/**
 * @file packages/schema/src/session-status-event.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

export * as SessionStatusEvent from "./session-status-event.js"

import { Schema } from "effect"
import { optional } from "./schema.js"
import { Event } from "./event.js"
import { NonNegativeInt } from "./schema.js"
import { SessionID } from "./session-id.js"

/** Info — documented for Open MAGO Kit API/type reference. */
export const Info = Schema.Union([
  Schema.Struct({
    type: Schema.Literal("idle"),
  }),
  Schema.Struct({
    type: Schema.Literal("retry"),
    attempt: NonNegativeInt,
    message: Schema.String,
    action: optional(
      Schema.Struct({
        reason: Schema.String,
        provider: Schema.String,
        title: Schema.String,
        message: Schema.String,
        label: Schema.String,
        link: optional(Schema.String),
      }),
    ),
    next: NonNegativeInt,
  }),
  Schema.Struct({
    type: Schema.Literal("busy"),
  }),
]).annotate({ identifier: "SessionStatus" })
/** Info — documented for Open MAGO Kit API/type reference. */
export type Info = Schema.Schema.Type<typeof Info>

/** Status — documented for Open MAGO Kit API/type reference. */
export const Status = Event.ephemeral({
  type: "session.status",
  // The bare SessionStatus identifier belongs to the status union above.
  identifier: "SessionStatusUpdated",
  schema: {
    sessionID: SessionID,
    status: Info,
  },
})

// deprecated
/** Idle — documented for Open MAGO Kit API/type reference. */
export const Idle = Event.ephemeral({
  type: "session.idle",
  schema: {
    sessionID: SessionID,
  },
})

/** Definitions — documented for Open MAGO Kit API/type reference. */
export const Definitions = Event.inventory(Status, Idle)
