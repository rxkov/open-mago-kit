/**
 * @file packages/ai/src/utils/json.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { Schema } from "effect"

/** Json — documented for Open MAGO Kit API/type reference. */
export const Json = Schema.fromJsonString(Schema.Unknown)
/** decodeJson — documented for Open MAGO Kit API/type reference. */
export const decodeJson = Schema.decodeUnknownSync(Json)
/** encodeJson — documented for Open MAGO Kit API/type reference. */
export const encodeJson = Schema.encodeSync(Json)
