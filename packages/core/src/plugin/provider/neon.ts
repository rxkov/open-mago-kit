/**
 * @file packages/core/src/plugin/provider/neon.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { Effect } from "effect"
import { define } from "@opencode/plugin/effect/plugin"

/** NeonPlugin — documented for Open MAGO Kit API/type reference. */
export const NeonPlugin = define({
  id: "opencode.provider.neon",
  effect: Effect.fn(function* (ctx) {
    yield* ctx.integration.transform((editor) => {
      // models.dev also lists NEON_AI_GATEWAY_BASE_URL, which only fills the base URL template.
      editor.method.update({ integrationID: "neon", method: { type: "env", names: ["NEON_AI_GATEWAY_TOKEN"] } })
    })
  }),
})
