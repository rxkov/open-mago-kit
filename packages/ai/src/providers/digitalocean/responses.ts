/**
 * @file packages/ai/src/providers/digitalocean/responses.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import type { OpenResponsesProviderOptionsInput } from "../open-responses-options.js"
import type { DigitalOcean } from "../digitalocean.js"
/** export — documented for Open MAGO Kit API/type reference. */
export { responsesModel as model } from "../digitalocean.js"
/** Settings — documented for Open MAGO Kit API/type reference. */
export type Settings = DigitalOcean.Settings<OpenResponsesProviderOptionsInput>
