/**
 * @file packages/schema/src/file-diff.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

export * as FileDiff from "./file-diff.js"

import { Schema } from "effect"
import { NonNegativeInt, optional } from "./schema.js"

/** Info — documented for Open MAGO Kit API/type reference. */
export const Info = Schema.Struct({
  file: Schema.String,
  patch: Schema.String,
  additions: NonNegativeInt,
  deletions: NonNegativeInt,
  status: Schema.Literals(["added", "deleted", "modified"]),
  /** Marks the entry a folder listing adds for itself when it stopped before showing or checking every entry. */
  more: Schema.Literal(true).pipe(optional),
}).annotate({ identifier: "FileDiff.Info" })
/** Info — documented for Open MAGO Kit API/type reference. */
export interface Info extends Schema.Schema.Type<typeof Info> {}

/** V1 snapshot and persisted session diff shape. */
export const LegacyInfo = Schema.Struct({
  file: Schema.String.pipe(optional),
  patch: Schema.String.pipe(optional),
  additions: Schema.Finite,
  deletions: Schema.Finite,
  status: Schema.Literals(["added", "deleted", "modified"]).pipe(optional),
}).annotate({ identifier: "FileDiff.LegacyInfo" })
/** LegacyInfo — documented for Open MAGO Kit API/type reference. */
export interface LegacyInfo extends Schema.Schema.Type<typeof LegacyInfo> {}
