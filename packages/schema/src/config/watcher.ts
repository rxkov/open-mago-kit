/**
 * @file packages/schema/src/config/watcher.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

export * as ConfigWatcher from "./watcher.js"

import { Schema } from "effect"
import { optional } from "../schema.js"

/** Info — documented for Open MAGO Kit API/type reference. */
export class Info extends Schema.Class<Info>("Config.Watcher")({
  ignore: Schema.String.pipe(Schema.Array, optional),
}) {}
