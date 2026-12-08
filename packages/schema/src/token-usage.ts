/**
 * @file packages/schema/src/token-usage.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

export * as TokenUsage from "./token-usage.js"

import { Schema } from "effect"

/** Info — documented for Open MAGO Kit API/type reference. */
export interface Info extends Schema.Schema.Type<typeof Info> {}
/** Info — documented for Open MAGO Kit API/type reference. */
export const Info = Schema.Struct({
  input: Schema.Finite,
  output: Schema.Finite,
  reasoning: Schema.Finite,
  cache: Schema.Struct({
    read: Schema.Finite,
    write: Schema.Finite,
  }),
}).annotate({ identifier: "TokenUsage.Info" })

/** total — documented for Open MAGO Kit API/type reference. */
export function total(tokens: Info) {
  return tokens.input + tokens.output + tokens.reasoning + tokens.cache.read + tokens.cache.write
}
