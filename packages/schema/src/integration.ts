/**
 * @file packages/schema/src/integration.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

export * as Integration from "./integration.js"

import { Schema } from "effect"
import { optional } from "./schema.js"
import { ephemeral, inventory } from "./event.js"
import { Connection } from "./connection.js"
import { ascending } from "./identifier.js"
import { statics } from "./schema.js"
import { IntegrationID, IntegrationMethodID } from "./integration-id.js"
import { Form } from "./form.js"

/** ID — documented for Open MAGO Kit API/type reference. */
export const ID = IntegrationID
/** ID — documented for Open MAGO Kit API/type reference. */
export type ID = typeof ID.Type

/** MethodID — documented for Open MAGO Kit API/type reference. */
export const MethodID = IntegrationMethodID
/** MethodID — documented for Open MAGO Kit API/type reference. */
export type MethodID = typeof MethodID.Type

/** OAuthMethod — documented for Open MAGO Kit API/type reference. */
export interface OAuthMethod extends Schema.Schema.Type<typeof OAuthMethod> {}
/** OAuthMethod — documented for Open MAGO Kit API/type reference. */
export const OAuthMethod = Schema.Struct({
  id: MethodID,
  type: Schema.Literal("oauth"),
  label: Schema.String,
  form: optional(Form.Fields),
}).annotate({ identifier: "Integration.OAuthMethod" })

/** CommandMethod — documented for Open MAGO Kit API/type reference. */
export interface CommandMethod extends Schema.Schema.Type<typeof CommandMethod> {}
/** CommandMethod — documented for Open MAGO Kit API/type reference. */
export const CommandMethod = Schema.Struct({
  id: MethodID,
  type: Schema.Literal("command"),
  label: Schema.String,
  command: Schema.Array(Schema.String),
}).annotate({ identifier: "Integration.CommandMethod" })

/** KeyMethod — documented for Open MAGO Kit API/type reference. */
export interface KeyMethod extends Schema.Schema.Type<typeof KeyMethod> {}
/** KeyMethod — documented for Open MAGO Kit API/type reference. */
export const KeyMethod = Schema.Struct({
  type: Schema.Literal("key"),
  label: optional(Schema.String),
  form: optional(Form.Fields),
}).annotate({ identifier: "Integration.KeyMethod" })

/** Saves a reference to credentials managed outside opencode, configured by the form answers. */
export interface ExternalMethod extends Schema.Schema.Type<typeof ExternalMethod> {}
/** ExternalMethod — documented for Open MAGO Kit API/type reference. */
export const ExternalMethod = Schema.Struct({
  id: MethodID,
  type: Schema.Literal("external"),
  label: Schema.String,
  form: optional(Form.Fields),
}).annotate({ identifier: "Integration.ExternalMethod" })

/** EnvMethod — documented for Open MAGO Kit API/type reference. */
export interface EnvMethod extends Schema.Schema.Type<typeof EnvMethod> {}
/** EnvMethod — documented for Open MAGO Kit API/type reference. */
export const EnvMethod = Schema.Struct({
  type: Schema.Literal("env"),
  names: Schema.Array(Schema.String),
}).annotate({ identifier: "Integration.EnvMethod" })

/** Method — documented for Open MAGO Kit API/type reference. */
export const Method = Schema.Union([OAuthMethod, CommandMethod, KeyMethod, ExternalMethod, EnvMethod])
  .pipe(Schema.toTaggedUnion("type"))
  .annotate({ identifier: "Integration.Method" })
/** Method — documented for Open MAGO Kit API/type reference. */
export type Method = typeof Method.Type

const Updated = ephemeral({
  type: "integration.updated",
  schema: {},
})
/** Event — documented for Open MAGO Kit API/type reference. */
export const Event = { Updated, Definitions: inventory(Updated) }

/** Ref — documented for Open MAGO Kit API/type reference. */
export interface Ref extends Schema.Schema.Type<typeof Ref> {}
/** Ref — documented for Open MAGO Kit API/type reference. */
export const Ref = Schema.Struct({
  id: ID,
  name: Schema.String,
  metadata: optional(Schema.Record(Schema.String, Schema.Any)),
}).annotate({ identifier: "Integration.Ref" })

/** Info — documented for Open MAGO Kit API/type reference. */
export const Info = Schema.Struct({
  id: ID,
  name: Schema.String,
  metadata: optional(Schema.Record(Schema.String, Schema.Any)),
  methods: Schema.Array(Method),
  connections: Schema.Array(Connection.Info),
}).annotate({ identifier: "Integration.Info" })
/** Info — documented for Open MAGO Kit API/type reference. */
export interface Info extends Schema.Schema.Type<typeof Info> {}

/** AttemptID — documented for Open MAGO Kit API/type reference. */
export const AttemptID = Schema.String.pipe(
  Schema.brand("Integration.AttemptID"),
  Schema.annotate({ identifier: "Integration.AttemptID" }),
  statics((schema) => ({ create: () => schema.make("con_" + ascending()) })),
)
/** AttemptID — documented for Open MAGO Kit API/type reference. */
export type AttemptID = typeof AttemptID.Type

const AttemptTime = Schema.Struct({
  created: Schema.Number,
  expires: Schema.Number,
})

/** Attempt — documented for Open MAGO Kit API/type reference. */
export class Attempt extends Schema.Class<Attempt>("Integration.Attempt")({
  attemptID: AttemptID,
  url: Schema.String,
  instructions: Schema.String,
  mode: Schema.Literals(["auto", "code"]),
  /** An `auto` attempt also accepts the redirect URL pasted from the browser as its `code`. */
  paste: Schema.optionalKey(Schema.Literal(true)),
  time: AttemptTime,
}) {}

/** AttemptStatus — documented for Open MAGO Kit API/type reference. */
export const AttemptStatus = Schema.Union([
  Schema.Struct({ status: Schema.Literal("pending"), time: AttemptTime }),
  Schema.Struct({ status: Schema.Literal("complete"), time: AttemptTime }),
  Schema.Struct({ status: Schema.Literal("failed"), message: Schema.String, time: AttemptTime }),
  Schema.Struct({ status: Schema.Literal("expired"), time: AttemptTime }),
])
  .pipe(Schema.toTaggedUnion("status"))
  .annotate({ identifier: "Integration.AttemptStatus" })
/** AttemptStatus — documented for Open MAGO Kit API/type reference. */
export type AttemptStatus = typeof AttemptStatus.Type

/** CommandAttempt — documented for Open MAGO Kit API/type reference. */
export interface CommandAttempt extends Schema.Schema.Type<typeof CommandAttempt> {}
/** CommandAttempt — documented for Open MAGO Kit API/type reference. */
export const CommandAttempt = Schema.Struct({
  attemptID: AttemptID,
  time: AttemptTime,
}).annotate({ identifier: "Integration.CommandAttempt" })

/** CommandAttemptStatus — documented for Open MAGO Kit API/type reference. */
export const CommandAttemptStatus = Schema.Union([
  Schema.Struct({ status: Schema.Literal("pending"), message: optional(Schema.String), time: AttemptTime }),
  Schema.Struct({ status: Schema.Literal("complete"), time: AttemptTime }),
  Schema.Struct({ status: Schema.Literal("failed"), message: Schema.String, time: AttemptTime }),
  Schema.Struct({ status: Schema.Literal("expired"), time: AttemptTime }),
])
  .pipe(Schema.toTaggedUnion("status"))
  .annotate({ identifier: "Integration.CommandAttemptStatus" })
/** CommandAttemptStatus — documented for Open MAGO Kit API/type reference. */
export type CommandAttemptStatus = typeof CommandAttemptStatus.Type
