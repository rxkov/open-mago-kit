/**
 * @file packages/schema/src/money.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

export * as Money from "./money.js"

import { Schema } from "effect"
import { statics } from "./schema.js"

/** USD — documented for Open MAGO Kit API/type reference. */
export const USD = Schema.Finite.pipe(
  Schema.brand("Money.USD"),
  Schema.annotate({ identifier: "Money.USD" }),
  statics((schema) => ({ zero: schema.make(0) })),
)
/** USD — documented for Open MAGO Kit API/type reference. */
export type USD = typeof USD.Type

/** USDPerMillionTokens — documented for Open MAGO Kit API/type reference. */
export const USDPerMillionTokens = Schema.Finite.pipe(
  Schema.brand("Money.USDPerMillionTokens"),
  Schema.annotate({ identifier: "Money.USDPerMillionTokens" }),
  statics((schema) => ({ zero: schema.make(0) })),
)
/** USDPerMillionTokens — documented for Open MAGO Kit API/type reference. */
export type USDPerMillionTokens = typeof USDPerMillionTokens.Type
