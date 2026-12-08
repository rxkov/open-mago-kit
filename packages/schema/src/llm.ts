/**
 * @file packages/schema/src/llm.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

export * as LLM from "./llm.js"

import { Schema } from "effect"

/** FinishReason — documented for Open MAGO Kit API/type reference. */
export const FinishReason = Schema.Literals(["stop", "length", "tool-calls", "content-filter", "error", "unknown"])
/** FinishReason — documented for Open MAGO Kit API/type reference. */
export type FinishReason = typeof FinishReason.Type
