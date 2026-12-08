/**
 * @file packages/schema/src/config/shell.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

export * as ConfigShell from "./shell.js"

import { Schema } from "effect"

/** Option — documented for Open MAGO Kit API/type reference. */
export const Option = Schema.Struct({
  path: Schema.String,
  name: Schema.String,
  acceptable: Schema.Boolean,
}).annotate({ identifier: "ConfigShell.Option" })
/** Option — documented for Open MAGO Kit API/type reference. */
export interface Option extends Schema.Schema.Type<typeof Option> {}
