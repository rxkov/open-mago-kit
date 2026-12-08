/**
 * @file packages/core/src/plugin/provider/configured.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { Effect, Option } from "effect"
import type { Document, Entry } from "@opencode/schema/config"
import { Config } from "../../config.js"
import { Provider } from "../../provider.js"

/** configuredSettings — documented for Open MAGO Kit API/type reference. */
export const configuredSettings = Effect.fn("ProviderPlugin.configuredSettings")(function* (id: Provider.ID) {
  const providers = yield* Provider.Service
  const current = (yield* providers.get(id))?.settings
  const service = yield* Effect.serviceOption(Config.Service)
  const entries = Option.isSome(service) ? yield* service.value.entries() : []
  return foldSettings(entries, id, current)
})

/** foldSettings — documented for Open MAGO Kit API/type reference. */
export function foldSettings(entries: readonly Entry[], id: string, initial: Provider.Settings | undefined) {
  return entries
    .filter((entry): entry is Document => entry.type === "document")
    .reduce((settings, entry) => Provider.mergeOverlay(settings, entry.info.providers?.[id]?.settings), initial)
}
