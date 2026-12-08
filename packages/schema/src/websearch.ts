/**
 * @file packages/schema/src/websearch.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

export * as WebSearch from "./websearch.js"

import { Schema } from "effect"
import { ephemeral, inventory } from "./event.js"
import { optional } from "./schema.js"

/** ID — documented for Open MAGO Kit API/type reference. */
export const ID = Schema.String.pipe(Schema.brand("WebSearch.ID"), Schema.annotate({ identifier: "WebSearch.ID" }))
/** ID — documented for Open MAGO Kit API/type reference. */
export type ID = typeof ID.Type

/** Provider — documented for Open MAGO Kit API/type reference. */
export interface Provider extends Schema.Schema.Type<typeof Provider> {}
/** Provider — documented for Open MAGO Kit API/type reference. */
export const Provider = Schema.Struct({
  id: ID,
  name: Schema.String,
}).annotate({ identifier: "WebSearch.Provider" })

/** Input — documented for Open MAGO Kit API/type reference. */
export interface Input extends Schema.Schema.Type<typeof Input> {}
/** Input — documented for Open MAGO Kit API/type reference. */
export const Input = Schema.Struct({
  query: Schema.String,
  providerID: ID.pipe(optional),
}).annotate({ identifier: "WebSearch.Input" })
/** ProviderInput — documented for Open MAGO Kit API/type reference. */
export type ProviderInput = Pick<Input, "query">

/** Result — documented for Open MAGO Kit API/type reference. */
export interface Result extends Schema.Schema.Type<typeof Result> {}
/** Result — documented for Open MAGO Kit API/type reference. */
export const Result = Schema.Struct({
  url: Schema.String,
  title: Schema.String.pipe(optional),
  content: Schema.String.pipe(optional),
  time: Schema.Struct({
    published: Schema.Finite.pipe(optional).annotate({
      description: "Publication time in milliseconds since the Unix epoch",
    }),
  }),
}).annotate({ identifier: "WebSearch.Result" })

/** Response — documented for Open MAGO Kit API/type reference. */
export class Response extends Schema.Class<Response>("WebSearch.Response")({
  providerID: ID,
  results: Schema.Array(Result),
}) {}

const Updated = ephemeral({
  type: "websearch.updated",
  schema: {},
})
/** Event — documented for Open MAGO Kit API/type reference. */
export const Event = { Updated, Definitions: inventory(Updated) }
