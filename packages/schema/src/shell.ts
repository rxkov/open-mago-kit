/**
 * @file packages/schema/src/shell.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

export * as Shell from "./shell.js"

import { Schema } from "effect"
import { optional } from "./schema.js"
import { ephemeral, inventory } from "./event.js"
import { ascending } from "./identifier.js"
import { NonNegativeInt, statics } from "./schema.js"

const IDSchema = Schema.String.check(Schema.isStartingWith("sh_")).pipe(
  Schema.brand("Shell.ID"),
  Schema.annotate({ identifier: "Shell.ID" }),
)

/** ID — documented for Open MAGO Kit API/type reference. */
export const ID = IDSchema.pipe(
  statics((schema: typeof IDSchema) => {
    const create = () => schema.make("sh_" + ascending())
    return {
      create,
      ascending: (id?: string) => (id === undefined ? create() : schema.make(id)),
    }
  }),
)
/** ID — documented for Open MAGO Kit API/type reference. */
export type ID = typeof ID.Type

/** Status — documented for Open MAGO Kit API/type reference. */
export const Status = Schema.Literals(["running", "exited", "timeout", "killed"])
/** Status — documented for Open MAGO Kit API/type reference. */
export type Status = typeof Status.Type

/** Time — documented for Open MAGO Kit API/type reference. */
export const Time = Schema.Struct({
  started: Schema.Finite.annotate({ description: "Start time in milliseconds since the Unix epoch" }),
  completed: optional(Schema.Finite).annotate({
    description: "Completion time in milliseconds since the Unix epoch",
  }),
})
/** Time — documented for Open MAGO Kit API/type reference. */
export interface Time extends Schema.Schema.Type<typeof Time> {}

// Opaque caller-supplied tags echoed back on Info and events. The Shell service never interprets
// these; callers (e.g. ShellTool stores the originating session ID) use them to filter or correlate.
/** Metadata — documented for Open MAGO Kit API/type reference. */
export const Metadata = Schema.Record(Schema.String, Schema.Unknown)
/** Metadata — documented for Open MAGO Kit API/type reference. */
export type Metadata = typeof Metadata.Type

/** Info — documented for Open MAGO Kit API/type reference. */
export const Info = Schema.Struct({
  id: ID,
  status: Status,
  command: Schema.String,
  cwd: Schema.String,
  shell: Schema.String,
  // Absolute path of the file capturing combined stdout/stderr. Page through it via `output`.
  file: Schema.String,
  pid: optional(NonNegativeInt),
  exit: optional(Schema.Finite),
  signal: optional(Schema.String),
  // Always present; defaults to an empty object when the creator supplies no metadata.
  metadata: Metadata,
  time: Time,
}).annotate({ identifier: "Shell.Info" })
/** Info — documented for Open MAGO Kit API/type reference. */
export interface Info extends Schema.Schema.Type<typeof Info> {}

const Created = ephemeral({ type: "shell.created", schema: { info: Info } })
const Exited = ephemeral({ type: "shell.exited", schema: { id: ID, exit: optional(Schema.Finite), status: Status } })
const Deleted = ephemeral({ type: "shell.deleted", schema: { id: ID } })
/** Event — documented for Open MAGO Kit API/type reference. */
export const Event = { Created, Exited, Deleted, Definitions: inventory(Created, Exited, Deleted) }

/** CreateInput — documented for Open MAGO Kit API/type reference. */
export const CreateInput = Schema.Struct({
  command: Schema.String,
  cwd: optional(Schema.String),
  timeout: optional(NonNegativeInt),
  metadata: optional(Metadata),
})
/** CreateInput — documented for Open MAGO Kit API/type reference. */
export interface CreateInput extends Schema.Schema.Type<typeof CreateInput> {}

// Descriptions sit on the inner schema because the query string codec drops annotations on `optional` itself.
/** OutputInput — documented for Open MAGO Kit API/type reference. */
export const OutputInput = Schema.Struct({
  cursor: optional(
    NonNegativeInt.annotateKey({
      description: "Byte offset to read from, such as the cursor of the previous page. Defaults to 0.",
    }),
  ),
  limit: optional(NonNegativeInt.annotateKey({ description: "Maximum number of bytes to return. Defaults to 65536." })),
})
/** OutputInput — documented for Open MAGO Kit API/type reference. */
export interface OutputInput extends Schema.Schema.Type<typeof OutputInput> {}

/** Output — documented for Open MAGO Kit API/type reference. */
export const Output = Schema.Struct({
  output: Schema.String,
  // Absolute cursor after this page. Equals `size` once fully caught up.
  cursor: NonNegativeInt,
  // Total bytes captured so far. A consumer has more to page while `cursor < size`.
  size: NonNegativeInt,
  truncated: Schema.Boolean,
})
/** Output — documented for Open MAGO Kit API/type reference. */
export interface Output extends Schema.Schema.Type<typeof Output> {}
