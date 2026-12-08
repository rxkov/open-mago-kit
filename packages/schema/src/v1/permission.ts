/**
 * @file packages/schema/src/v1/permission.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

export * as PermissionV1 from "./permission.js"

import { Schema } from "effect"
import { ephemeral, inventory } from "../event.js"
import { ascending } from "../identifier.js"
import { Project } from "../project.js"
import { statics } from "../schema.js"
import { SessionID } from "../session-id.js"

/** ID — documented for Open MAGO Kit API/type reference. */
export const ID = Schema.String.check(Schema.isStartingWith("per")).pipe(
  Schema.brand("PermissionV1.ID"),
  statics((schema) => ({ ascending: (id?: string) => schema.make(id ?? "per_" + ascending()) })),
)
/** ID — documented for Open MAGO Kit API/type reference. */
export type ID = typeof ID.Type

/** Action — documented for Open MAGO Kit API/type reference. */
export const Action = Schema.Literals(["allow", "deny", "ask"]).annotate({ identifier: "PermissionV1.Action" })
/** Action — documented for Open MAGO Kit API/type reference. */
export type Action = typeof Action.Type

/** Rule — documented for Open MAGO Kit API/type reference. */
export const Rule = Schema.Struct({ permission: Schema.String, pattern: Schema.String, action: Action }).annotate({
  identifier: "PermissionV1.Rule",
})
/** Rule — documented for Open MAGO Kit API/type reference. */
export type Rule = typeof Rule.Type

/** Ruleset — documented for Open MAGO Kit API/type reference. */
export const Ruleset = Schema.Array(Rule).annotate({ identifier: "PermissionV1.Ruleset" })
/** Ruleset — documented for Open MAGO Kit API/type reference. */
export type Ruleset = typeof Ruleset.Type

/** Request — documented for Open MAGO Kit API/type reference. */
export const Request = Schema.Struct({
  id: ID,
  sessionID: SessionID,
  permission: Schema.String,
  patterns: Schema.Array(Schema.String),
  metadata: Schema.Record(Schema.String, Schema.Unknown),
  always: Schema.Array(Schema.String),
  tool: Schema.optional(Schema.Struct({ messageID: Schema.String, callID: Schema.String })),
}).annotate({ identifier: "PermissionV1.Request" })
/** Request — documented for Open MAGO Kit API/type reference. */
export type Request = typeof Request.Type

/** Reply — documented for Open MAGO Kit API/type reference. */
export const Reply = Schema.Literals(["once", "always", "reject"])
/** Reply — documented for Open MAGO Kit API/type reference. */
export type Reply = typeof Reply.Type

/** ReplyBody — documented for Open MAGO Kit API/type reference. */
export const ReplyBody = Schema.Struct({ reply: Reply, message: Schema.optional(Schema.String) }).annotate({
  identifier: "PermissionV1.ReplyBody",
})
/** ReplyBody — documented for Open MAGO Kit API/type reference. */
export type ReplyBody = typeof ReplyBody.Type

/** Approval — documented for Open MAGO Kit API/type reference. */
export const Approval = Schema.Struct({ projectID: Project.ID, patterns: Schema.Array(Schema.String) }).annotate({
  identifier: "PermissionV1.Approval",
})
/** Approval — documented for Open MAGO Kit API/type reference. */
export type Approval = typeof Approval.Type

/** AskInput — documented for Open MAGO Kit API/type reference. */
export const AskInput = Schema.Struct({ ...Request.fields, id: Schema.optional(ID), ruleset: Ruleset }).annotate({
  identifier: "PermissionV1.AskInput",
})
/** AskInput — documented for Open MAGO Kit API/type reference. */
export type AskInput = typeof AskInput.Type

/** ReplyInput — documented for Open MAGO Kit API/type reference. */
export const ReplyInput = Schema.Struct({ requestID: ID, ...ReplyBody.fields }).annotate({
  identifier: "PermissionV1.ReplyInput",
})
/** ReplyInput — documented for Open MAGO Kit API/type reference. */
export type ReplyInput = typeof ReplyInput.Type

const Asked = ephemeral({ type: "permission.asked", schema: Request.fields })
const Replied = ephemeral({
  type: "permission.replied",
  schema: { sessionID: SessionID, requestID: ID, reply: Reply },
})
/** Event — documented for Open MAGO Kit API/type reference. */
export const Event = { Asked, Replied, Definitions: inventory(Asked, Replied) }
