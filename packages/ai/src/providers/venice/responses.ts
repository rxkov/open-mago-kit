/**
 * @file packages/ai/src/providers/venice/responses.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import type { OpenResponsesProviderOptionsInput } from "../open-responses-options.js"
import type { Venice } from "../venice.js"
/** export — documented for Open MAGO Kit API/type reference. */
export { responsesModel as model } from "../venice.js"
/** Settings — documented for Open MAGO Kit API/type reference. */
export type Settings = Venice.Settings<OpenResponsesProviderOptionsInput>
