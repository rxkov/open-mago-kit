/**
 * @file packages/plugin/src/effect/websearch.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import type { WebSearch } from "@opencode/schema/websearch"
import type { WebSearchApi } from "@opencode/client/effect/api"
import type { Effect } from "effect"
import type { Transform } from "./registration.js"

/** WebSearchDefinition — documented for Open MAGO Kit API/type reference. */
export interface WebSearchDefinition {
  readonly id: string
  readonly name: string
  readonly execute: (input: WebSearch.ProviderInput) => Effect.Effect<readonly WebSearch.Result[], unknown>
}

/** WebSearchDomain — documented for Open MAGO Kit API/type reference. */
export interface WebSearchDomain extends WebSearchApi<unknown> {
  readonly transform: Transform<WebSearchEditor>
  readonly reload: () => Effect.Effect<void>
}

/** WebSearchEditor — documented for Open MAGO Kit API/type reference. */
export interface WebSearchEditor {
  add(definition: WebSearchDefinition): void
  readonly default: {
    get(): string | false | undefined
    set(selection: string | false): void
  }
}
