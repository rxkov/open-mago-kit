/**
 * @file packages/schema/src/persistent-pty.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

export * as PersistentPty from "./persistent-pty.js"

import { Schema } from "effect"
import { ephemeral, inventory } from "./event.js"
import { Pty } from "./pty.js"
import { NonNegativeInt, PositiveInt, optional } from "./schema.js"
import { Session } from "./session.js"

/** Info — documented for Open MAGO Kit API/type reference. */
export const Info = Schema.Struct({
  ...Pty.Info.fields,
  sessionID: Session.ID,
  userTitle: Schema.NullOr(Schema.String),
  foregroundProcess: Schema.NullOr(Schema.String),
  size: Schema.Struct({ cols: PositiveInt, rows: PositiveInt }),
  output: Schema.Struct({ head: NonNegativeInt, tail: NonNegativeInt }),
}).annotate({ identifier: "PersistentPty.Info" })
/** Info — documented for Open MAGO Kit API/type reference. */
export interface Info extends Schema.Schema.Type<typeof Info> {}

/** Handoff — documented for Open MAGO Kit API/type reference. */
export const Handoff = Schema.Struct({
  directory: Schema.String,
  instanceID: Schema.String,
  ticket: Schema.String,
  expiresAt: Schema.Number,
}).annotate({ identifier: "PersistentPty.Handoff" })
/** Handoff — documented for Open MAGO Kit API/type reference. */
export interface Handoff extends Schema.Schema.Type<typeof Handoff> {}

/** CreateInput — documented for Open MAGO Kit API/type reference. */
export const CreateInput = Schema.Struct({
  command: optional(Schema.String),
  args: Schema.Array(Schema.String),
  cwd: optional(Schema.String),
  title: Schema.String,
  env: Schema.Record(Schema.String, Schema.String),
  size: optional(Schema.Struct({ cols: PositiveInt, rows: PositiveInt })),
}).annotate({ identifier: "PersistentPty.CreateInput" })
/** CreateInput — documented for Open MAGO Kit API/type reference. */
export interface CreateInput extends Schema.Schema.Type<typeof CreateInput> {}

/** UpdateInput — documented for Open MAGO Kit API/type reference. */
export const UpdateInput = Schema.Struct({
  attachmentID: optional(Schema.String),
  size: optional(Schema.Struct({ cols: PositiveInt, rows: PositiveInt })),
  title: optional(Schema.NullOr(Schema.String)),
}).annotate({ identifier: "PersistentPty.UpdateInput" })
/** UpdateInput — documented for Open MAGO Kit API/type reference. */
export interface UpdateInput extends Schema.Schema.Type<typeof UpdateInput> {}

/** Snapshot — documented for Open MAGO Kit API/type reference. */
export const Snapshot = Schema.Struct({
  info: Info,
  text: Schema.String,
  checkpoint: Schema.Uint8Array,
  cursor: Schema.Struct({ x: NonNegativeInt, y: NonNegativeInt }),
}).annotate({ identifier: "PersistentPty.Snapshot" })
/** Snapshot — documented for Open MAGO Kit API/type reference. */
export interface Snapshot extends Schema.Schema.Type<typeof Snapshot> {}

/** ReadLines — documented for Open MAGO Kit API/type reference. */
export const ReadLines = PositiveInt.check(Schema.isLessThanOrEqualTo(65535)).annotate({
  identifier: "PersistentPty.ReadLines",
})

/** ReadResult — documented for Open MAGO Kit API/type reference. */
export const ReadResult = Schema.Struct({
  ptyID: Pty.ID,
  title: Schema.String,
  cwd: Schema.String,
  foregroundProcess: Schema.NullOr(Schema.String),
  screen: Schema.Struct({
    text: Schema.String,
    cols: PositiveInt,
    rows: PositiveInt,
    cursor: Snapshot.fields.cursor,
  }),
}).annotate({ identifier: "PersistentPty.ReadResult" })
/** ReadResult — documented for Open MAGO Kit API/type reference. */
export interface ReadResult extends Schema.Schema.Type<typeof ReadResult> {}

/** Added — documented for Open MAGO Kit API/type reference. */
export const Added = ephemeral({ type: "persistent-pty.added", schema: { sessionID: Session.ID, terminal: Info } })
/** Removed — documented for Open MAGO Kit API/type reference. */
export const Removed = ephemeral({ type: "persistent-pty.removed", schema: { sessionID: Session.ID, ptyID: Pty.ID } })
/** Updated — documented for Open MAGO Kit API/type reference. */
export const Updated = ephemeral({ type: "persistent-pty.updated", schema: { sessionID: Session.ID, terminal: Info } })
/** Event — documented for Open MAGO Kit API/type reference. */
export const Event = { Added, Removed, Updated, Definitions: inventory(Added, Removed, Updated) }
