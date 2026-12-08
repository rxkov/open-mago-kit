/**
 * @file packages/core/src/v1/config/command.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

export * as ConfigCommandV1 from "./command.js"

import { Schema } from "effect"

/** Info — documented for Open MAGO Kit API/type reference. */
export const Info = Schema.Struct({
  template: Schema.String,
  description: Schema.optional(Schema.String),
  agent: Schema.optional(Schema.String),
  model: Schema.optional(Schema.String),
  variant: Schema.optional(Schema.String),
  subtask: Schema.optional(Schema.Boolean),
})
/** Info — documented for Open MAGO Kit API/type reference. */
export type Info = Schema.Schema.Type<typeof Info>
