/**
 * @file packages/core/src/v1/config/plugin.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

export * as ConfigPluginV1 from "./plugin.js"

import { Schema } from "effect"

/** Options — documented for Open MAGO Kit API/type reference. */
export const Options = Schema.Record(Schema.String, Schema.Unknown)
/** Options — documented for Open MAGO Kit API/type reference. */
export type Options = Schema.Schema.Type<typeof Options>

/** Spec — documented for Open MAGO Kit API/type reference. */
export const Spec = Schema.Union([Schema.String, Schema.mutable(Schema.Tuple([Schema.String, Options]))])
/** Spec — documented for Open MAGO Kit API/type reference. */
export type Spec = Schema.Schema.Type<typeof Spec>
