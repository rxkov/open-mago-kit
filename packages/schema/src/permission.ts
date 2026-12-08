/**
 * @file packages/schema/src/permission.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

export * as Permission from "./permission.js"

import { Schema } from "effect"
import { optional } from "./schema.js"
import { ephemeral, inventory } from "./event.js"
import { ascending } from "./identifier.js"
import { SessionID } from "./session-id.js"
import { statics } from "./schema.js"

/** ID — documented for Open MAGO Kit API/type reference. */
export const ID = Schema.String.check(Schema.isStartingWith("per")).pipe(
  Schema.brand("Permission.ID"),
  Schema.annotate({ identifier: "Permission.ID" }),
  statics((schema) => ({ create: (id?: string) => schema.make(id ?? "per_" + ascending()) })),
)
/** ID — documented for Open MAGO Kit API/type reference. */
export type ID = typeof ID.Type

/** Source — documented for Open MAGO Kit API/type reference. */
export const Source = Schema.Union([
  Schema.Struct({
    type: Schema.Literal("tool"),
    messageID: Schema.String,
    id: Schema.String,
  }),
]).annotate({ identifier: "Permission.Source" })
/** Source — documented for Open MAGO Kit API/type reference. */
export type Source = typeof Source.Type

const RequestFields = {
  sessionID: SessionID,
  action: Schema.String,
  resources: Schema.Array(Schema.String),
  save: Schema.Array(Schema.String).pipe(optional),
  metadata: Schema.Record(Schema.String, Schema.Unknown).pipe(optional),
  source: Source.pipe(optional),
  message: Schema.String.pipe(optional),
}

/** Request — documented for Open MAGO Kit API/type reference. */
export const Request = Schema.Struct({
  id: ID,
  ...RequestFields,
}).annotate({ identifier: "Permission.Request" })
/** Request — documented for Open MAGO Kit API/type reference. */
export interface Request extends Schema.Schema.Type<typeof Request> {}

/** Reply — documented for Open MAGO Kit API/type reference. */
export const Reply = Schema.Literals(["once", "always", "reject"]).annotate({ identifier: "Permission.Reply" })
/** Reply — documented for Open MAGO Kit API/type reference. */
export type Reply = typeof Reply.Type

const Asked = ephemeral({ type: "permission.asked", schema: Request.fields })
const Replied = ephemeral({
  type: "permission.replied",
  schema: {
    sessionID: SessionID,
    requestID: ID,
    reply: Reply,
  },
})
/** Event — documented for Open MAGO Kit API/type reference. */
export const Event = { Asked, Replied, Definitions: inventory(Asked, Replied) }

/** Effect — documented for Open MAGO Kit API/type reference. */
export const Effect = Schema.Literals(["allow", "deny", "ask"]).annotate({ identifier: "Permission.Effect" })
/** Effect — documented for Open MAGO Kit API/type reference. */
export type Effect = typeof Effect.Type

/** Rule — documented for Open MAGO Kit API/type reference. */
export interface Rule extends Schema.Schema.Type<typeof Rule> {}
/** Rule — documented for Open MAGO Kit API/type reference. */
export const Rule = Schema.Struct({
  action: Schema.String,
  resource: Schema.String,
  effect: Effect,
}).annotate({ identifier: "Permission.Rule" })

/** Ruleset — documented for Open MAGO Kit API/type reference. */
export const Ruleset = Schema.Array(Rule).annotate({ identifier: "Permission.Ruleset" })
/** Ruleset — documented for Open MAGO Kit API/type reference. */
export type Ruleset = typeof Ruleset.Type
