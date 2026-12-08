/**
 * @file packages/schema/src/config/formatter.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

export * as ConfigFormatter from "./formatter.js"

import { Schema } from "effect"
import { optional } from "../schema.js"

/** Entry — documented for Open MAGO Kit API/type reference. */
export class Entry extends Schema.Class<Entry>("Config.Formatter.Entry")({
  disabled: Schema.Boolean.pipe(optional),
  command: Schema.String.pipe(Schema.Array, optional),
  environment: Schema.Record(Schema.String, Schema.String).pipe(optional),
  extensions: Schema.String.pipe(Schema.Array, optional),
}) {}

/** Info — documented for Open MAGO Kit API/type reference. */
export const Info = Schema.Union([Schema.Boolean, Schema.Record(Schema.String, Entry)])
