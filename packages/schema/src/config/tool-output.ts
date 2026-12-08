/**
 * @file packages/schema/src/config/tool-output.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

export * as ConfigToolOutput from "./tool-output.js"

import { Schema } from "effect"
import { optional, PositiveInt } from "../schema.js"

/** Info — documented for Open MAGO Kit API/type reference. */
export class Info extends Schema.Class<Info>("Config.ToolOutput")({
  max_lines: PositiveInt.pipe(optional),
  max_bytes: PositiveInt.pipe(optional),
}) {}
