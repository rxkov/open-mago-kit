/**
 * @file packages/schema/src/artifact.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

export * as Artifact from "./artifact.js"

import { Schema } from "effect"
import { ephemeral, inventory } from "./event.js"
import { ascending } from "./identifier.js"
import { optional, statics } from "./schema.js"
import { SessionID } from "./session-id.js"

/** ID — documented for Open MAGO Kit API/type reference. */
export const ID = Schema.String.check(Schema.isStartingWith("art_")).pipe(
  Schema.brand("Artifact.ID"),
  Schema.annotate({ identifier: "Artifact.ID" }),
  statics((schema) => ({
    create: () => schema.make("art_" + ascending()),
  })),
)
/** ID — documented for Open MAGO Kit API/type reference. */
export type ID = typeof ID.Type

/** ProviderID — documented for Open MAGO Kit API/type reference. */
export const ProviderID = Schema.Trim.check(Schema.isNonEmpty()).pipe(
  Schema.brand("Artifact.ProviderID"),
  Schema.annotate({ identifier: "Artifact.ProviderID" }),
)
/** ProviderID — documented for Open MAGO Kit API/type reference. */
export type ProviderID = typeof ProviderID.Type

/** Capability — documented for Open MAGO Kit API/type reference. */
export const Capability = Schema.Literals(["static", "server-code", "sqlite", "durable-objects"]).annotate({
  identifier: "Artifact.Capability",
})
/** Capability — documented for Open MAGO Kit API/type reference. */
export type Capability = typeof Capability.Type

/** Provider — documented for Open MAGO Kit API/type reference. */
export interface Provider extends Schema.Schema.Type<typeof Provider> {}
/** Provider — documented for Open MAGO Kit API/type reference. */
export const Provider = Schema.Struct({
  id: ProviderID,
  name: Schema.String,
  capabilities: Schema.Array(Capability),
  default: Schema.Boolean,
}).annotate({ identifier: "Artifact.Provider" })

/** Time — documented for Open MAGO Kit API/type reference. */
export interface Time extends Schema.Schema.Type<typeof Time> {}
/** Time — documented for Open MAGO Kit API/type reference. */
export const Time = Schema.Struct({
  created: Schema.Finite,
  updated: Schema.Finite,
}).annotate({ identifier: "Artifact.Time" })

/** Info — documented for Open MAGO Kit API/type reference. */
export interface Info extends Schema.Schema.Type<typeof Info> {}
/** Info — documented for Open MAGO Kit API/type reference. */
export const Info = Schema.Struct({
  id: ID,
  provider: ProviderID,
  sessionID: SessionID.pipe(optional),
  title: Schema.String,
  entry: Schema.String,
  url: Schema.String,
  time: Time,
}).annotate({ identifier: "Artifact.Info" })

/** Content — documented for Open MAGO Kit API/type reference. */
export interface Content extends Schema.Schema.Type<typeof Content> {}
/** Content — documented for Open MAGO Kit API/type reference. */
export const Content = Schema.Struct({
  info: Info,
  files: Schema.Record(Schema.String, Schema.String),
}).annotate({ identifier: "Artifact.Content" })

/** CreateInput — documented for Open MAGO Kit API/type reference. */
export interface CreateInput extends Schema.Schema.Type<typeof CreateInput> {}
/** CreateInput — documented for Open MAGO Kit API/type reference. */
export const CreateInput = Schema.Struct({
  title: Schema.String,
  files: Schema.Record(Schema.String, Schema.String),
  entry: Schema.String.pipe(optional),
  provider: ProviderID.pipe(optional),
  sessionID: SessionID.pipe(optional),
}).annotate({ identifier: "Artifact.CreateInput" })

/** UpdateInput — documented for Open MAGO Kit API/type reference. */
export interface UpdateInput extends Schema.Schema.Type<typeof UpdateInput> {}
/** UpdateInput — documented for Open MAGO Kit API/type reference. */
export const UpdateInput = Schema.Struct({
  title: Schema.String.pipe(optional),
  files: Schema.Record(Schema.String, Schema.String),
  entry: Schema.String.pipe(optional),
  sessionID: SessionID.pipe(optional),
}).annotate({ identifier: "Artifact.UpdateInput" })

const Updated = ephemeral({
  type: "artifact.updated",
  schema: {},
})
/** Event — documented for Open MAGO Kit API/type reference. */
export const Event = { Updated, Definitions: inventory(Updated) }
