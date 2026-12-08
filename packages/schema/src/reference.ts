/**
 * @file packages/schema/src/reference.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

export * as Reference from "./reference.js"

import { Schema } from "effect"
import { optional } from "./schema.js"
import { ephemeral, inventory } from "./event.js"
import { AbsolutePath } from "./schema.js"

const Updated = ephemeral({ type: "reference.updated", schema: {} })
/** Event — documented for Open MAGO Kit API/type reference. */
export const Event = { Updated, Definitions: inventory(Updated) }

/** LocalSource — documented for Open MAGO Kit API/type reference. */
export interface LocalSource extends Schema.Schema.Type<typeof LocalSource> {}
/** LocalSource — documented for Open MAGO Kit API/type reference. */
export const LocalSource = Schema.Struct({
  type: Schema.Literal("local"),
  path: AbsolutePath,
  description: Schema.String.pipe(optional),
  hidden: Schema.Boolean.pipe(optional),
}).annotate({ identifier: "Reference.LocalSource" })

/** GitSource — documented for Open MAGO Kit API/type reference. */
export interface GitSource extends Schema.Schema.Type<typeof GitSource> {}
/** GitSource — documented for Open MAGO Kit API/type reference. */
export const GitSource = Schema.Struct({
  type: Schema.Literal("git"),
  repository: Schema.String,
  branch: Schema.String.pipe(optional),
  description: Schema.String.pipe(optional),
  hidden: Schema.Boolean.pipe(optional),
}).annotate({ identifier: "Reference.GitSource" })

/** Source — documented for Open MAGO Kit API/type reference. */
export const Source = Schema.Union([LocalSource, GitSource])
  .pipe(Schema.toTaggedUnion("type"))
  .annotate({ identifier: "Reference.Source" })
/** Source — documented for Open MAGO Kit API/type reference. */
export type Source = typeof Source.Type

/** Info — documented for Open MAGO Kit API/type reference. */
export const Info = Schema.Struct({
  name: Schema.String,
  path: AbsolutePath,
  description: Schema.String.pipe(optional),
  hidden: Schema.Boolean.pipe(optional),
  source: Source,
}).annotate({ identifier: "Reference.Info" })
/** Info — documented for Open MAGO Kit API/type reference. */
export interface Info extends Schema.Schema.Type<typeof Info> {}
