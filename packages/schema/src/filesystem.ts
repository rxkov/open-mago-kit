/**
 * @file packages/schema/src/filesystem.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

export * as FileSystem from "./filesystem.js"

import { Schema } from "effect"
import { optional } from "./schema.js"
import { ephemeral, inventory } from "./event.js"
import { AbsolutePath, NonNegativeInt, PositiveInt, RelativePath } from "./schema.js"

const Changed = ephemeral({
  type: "filesystem.changed",
  schema: {
    file: Schema.String,
    event: Schema.Literals(["add", "change", "unlink"]),
  },
})
/** Event — documented for Open MAGO Kit API/type reference. */
export const Event = { Changed, Definitions: inventory(Changed) }

/** Entry — documented for Open MAGO Kit API/type reference. */
export interface Entry extends Schema.Schema.Type<typeof Entry> {}
/** Entry — documented for Open MAGO Kit API/type reference. */
export const Entry = Schema.Struct({
  path: RelativePath,
  type: Schema.Literals(["file", "directory"]),
}).annotate({ identifier: "FileSystem.Entry" })

/** Submatch — documented for Open MAGO Kit API/type reference. */
export interface Submatch extends Schema.Schema.Type<typeof Submatch> {}
/** Submatch — documented for Open MAGO Kit API/type reference. */
export const Submatch = Schema.Struct({
  text: Schema.String,
  start: NonNegativeInt,
  end: NonNegativeInt,
}).annotate({ identifier: "FileSystem.Submatch" })

/** Match — documented for Open MAGO Kit API/type reference. */
export interface Match extends Schema.Schema.Type<typeof Match> {}
/** Match — documented for Open MAGO Kit API/type reference. */
export const Match = Schema.Struct({
  entry: Entry,
  line: PositiveInt,
  offset: NonNegativeInt,
  text: Schema.String,
  submatches: Schema.Array(Submatch),
}).annotate({ identifier: "FileSystem.Match" })

/** FindInput — documented for Open MAGO Kit API/type reference. */
export class FindInput extends Schema.Class<FindInput>("FileSystem.FindInput")({
  query: Schema.String,
  type: Schema.Literals(["file", "directory"]).pipe(optional),
  limit: PositiveInt.pipe(optional),
}) {}

/** Write — documented for Open MAGO Kit API/type reference. */
export interface Write extends Schema.Schema.Type<typeof Write> {}
/** Write — documented for Open MAGO Kit API/type reference. */
export const Write = Schema.Struct({
  path: AbsolutePath,
}).annotate({ identifier: "FileSystem.Write" })
