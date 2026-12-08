/**
 * @file packages/schema/src/config/websearch.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

export * as ConfigWebSearch from "./websearch.js"

import { Schema } from "effect"
import { WebSearch } from "../websearch.js"

/** Info — documented for Open MAGO Kit API/type reference. */
export class Info extends Schema.Class<Info>("ConfigWebSearch.Info")({
  provider: Schema.Union([
    Schema.Literal("random").annotate({
      description:
        "Reuse a randomly selected provider until it is rate limited, then switch to another available provider.",
    }),
    WebSearch.ID,
  ]),
}) {}

/** Selection — documented for Open MAGO Kit API/type reference. */
export const Selection = Schema.Union([Schema.Literal(false), Info])
/** Selection — documented for Open MAGO Kit API/type reference. */
export type Selection = typeof Selection.Type
