/**
 * @file packages/core/src/util/token.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

export * as Token from "./token.js"

const CHARS_PER_TOKEN = 4

/** estimate — documented for Open MAGO Kit API/type reference. */
export const estimate = (input: string) => Math.max(0, Math.round(input.length / CHARS_PER_TOKEN))
