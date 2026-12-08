/**
 * @file packages/core/src/plugin/provider/dynamic.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { Effect } from "effect"
import { define } from "@opencode/plugin/effect/plugin"
import { Npm } from "@opencode/util/npm"
import { loadSDKFactory } from "./sdk-factory.js"

/** DynamicProviderPlugin — documented for Open MAGO Kit API/type reference. */
export const DynamicProviderPlugin = define({
  id: "opencode.provider.dynamic",
  effect: Effect.fn(function* (ctx) {
    const npm = yield* Npm.Service
    yield* ctx.aisdk.hook(
      "sdk",
      Effect.fn(function* (evt) {
        if (evt.sdk) return

        evt.sdk = ((yield* loadSDKFactory(npm, evt.package)) as (options: any) => any)(evt.options)
      }),
    )
  }),
})
