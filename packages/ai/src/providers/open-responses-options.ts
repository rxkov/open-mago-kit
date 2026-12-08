/**
 * @file packages/ai/src/providers/open-responses-options.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import type { Options } from "../protocols/utils/open-responses-options.js"

/** OpenResponsesOptionsInput — documented for Open MAGO Kit API/type reference. */
export type OpenResponsesOptionsInput = Options & { readonly [key: string]: unknown }
/** OpenResponsesProviderOptionsInput — documented for Open MAGO Kit API/type reference. */
export type OpenResponsesProviderOptionsInput = OpenResponsesOptionsInput
