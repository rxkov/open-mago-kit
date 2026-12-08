/**
 * @file packages/core/src/plugin/provider/cerebras.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { Effect } from "effect"
import { define } from "@opencode/plugin/effect/plugin"

/** CerebrasPlugin — documented for Open MAGO Kit API/type reference. */
export const CerebrasPlugin = define({
  id: "opencode.provider.cerebras",
  effect: Effect.fn(function* (ctx) {
    yield* ctx.provider.transform((evt) => {
      for (const item of evt.list()) {
        if (item.provider.package !== "@opencode/ai/providers/cerebras") continue
        evt.update(item.provider.id, (provider) => {
          provider.headers = { ...provider.headers, "X-Cerebras-3rd-Party-Integration": "opencode" }
        })
      }
    })
  }),
})
