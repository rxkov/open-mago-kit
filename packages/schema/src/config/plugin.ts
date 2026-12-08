/**
 * @file packages/schema/src/config/plugin.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

export * as ConfigPlugin from "./plugin.js"

import { Schema } from "effect"
import { optional } from "../schema.js"

/** Entry — documented for Open MAGO Kit API/type reference. */
export class Entry extends Schema.Class<Entry>("Config.Plugin.Entry")({
  package: Schema.String,
  options: Schema.Record(Schema.String, Schema.Unknown).pipe(optional),
}) {}

/** Plugin — documented for Open MAGO Kit API/type reference. */
export const Plugin = Schema.Union([Schema.String, Entry])
/** Plugin — documented for Open MAGO Kit API/type reference. */
export type Plugin = typeof Plugin.Type

/** Plugins — documented for Open MAGO Kit API/type reference. */
export const Plugins = Plugin.pipe(Schema.Array)
