/**
 * @file packages/ai/src/schema/ids.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { Schema } from "effect"

/** Stable string identifier for a protocol implementation. */
export const ProtocolID = Schema.String
/** ProtocolID — documented for Open MAGO Kit API/type reference. */
export type ProtocolID = Schema.Schema.Type<typeof ProtocolID>

/** Stable string identifier for the runnable route. */
export const RouteID = Schema.String
/** RouteID — documented for Open MAGO Kit API/type reference. */
export type RouteID = Schema.Schema.Type<typeof RouteID>

/** ModelID — documented for Open MAGO Kit API/type reference. */
export const ModelID = Schema.String.pipe(Schema.brand("AI.ModelID"))
/** ModelID — documented for Open MAGO Kit API/type reference. */
export type ModelID = typeof ModelID.Type

/** ProviderID — documented for Open MAGO Kit API/type reference. */
export const ProviderID = Schema.String.pipe(Schema.brand("AI.ProviderID"))
/** ProviderID — documented for Open MAGO Kit API/type reference. */
export type ProviderID = typeof ProviderID.Type

/** ResponseID — documented for Open MAGO Kit API/type reference. */
export const ResponseID = Schema.String
/** ResponseID — documented for Open MAGO Kit API/type reference. */
export type ResponseID = Schema.Schema.Type<typeof ResponseID>

/** ContentBlockID — documented for Open MAGO Kit API/type reference. */
export const ContentBlockID = Schema.String
/** ContentBlockID — documented for Open MAGO Kit API/type reference. */
export type ContentBlockID = Schema.Schema.Type<typeof ContentBlockID>

/** ToolCallID — documented for Open MAGO Kit API/type reference. */
export const ToolCallID = Schema.String
/** ToolCallID — documented for Open MAGO Kit API/type reference. */
export type ToolCallID = Schema.Schema.Type<typeof ToolCallID>
