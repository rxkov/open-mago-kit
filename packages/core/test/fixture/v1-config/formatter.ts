/**
 * @file packages/core/test/fixture/v1-config/formatter.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

export * as ConfigFormatterV1 from "./formatter"

import { Schema } from "effect"

/** Entry — documented for Open MAGO Kit API/type reference. */
export const Entry = Schema.Struct({
  disabled: Schema.optional(Schema.Boolean),
  command: Schema.optional(Schema.mutable(Schema.Array(Schema.String))),
  environment: Schema.optional(Schema.Record(Schema.String, Schema.String)),
  extensions: Schema.optional(Schema.mutable(Schema.Array(Schema.String))),
})

/** Info — documented for Open MAGO Kit API/type reference. */
export const Info = Schema.Union([Schema.Boolean, Schema.Record(Schema.String, Entry)])
/** Info — documented for Open MAGO Kit API/type reference. */
export type Info = Schema.Schema.Type<typeof Info>
