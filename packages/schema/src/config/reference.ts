/**
 * @file packages/schema/src/config/reference.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

export * as ConfigReference from "./reference.js"

import { Schema } from "effect"
import { optional } from "../schema.js"

/** Git — documented for Open MAGO Kit API/type reference. */
export class Git extends Schema.Class<Git>("Config.Reference.Git")({
  repository: Schema.String,
  branch: Schema.String.pipe(optional),
  description: Schema.String.pipe(optional),
  hidden: Schema.Boolean.pipe(optional),
}) {}

/** Local — documented for Open MAGO Kit API/type reference. */
export class Local extends Schema.Class<Local>("Config.Reference.Local")({
  path: Schema.String,
  description: Schema.String.pipe(optional),
  hidden: Schema.Boolean.pipe(optional),
}) {}

/** Entry — documented for Open MAGO Kit API/type reference. */
export const Entry = Schema.Union([Schema.String, Git, Local])
/** Entry — documented for Open MAGO Kit API/type reference. */
export type Entry = typeof Entry.Type

/** Info — documented for Open MAGO Kit API/type reference. */
export const Info = Schema.Record(Schema.String, Entry)
/** Info — documented for Open MAGO Kit API/type reference. */
export type Info = typeof Info.Type
