/**
 * @file packages/plugin/src/promise/websearch.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import type { WebSearch } from "@opencode/schema/websearch"
import type { WebSearchApi } from "@opencode/client/promise/api"
import type { Transform } from "./registration.js"

/** WebSearchDefinition — documented for Open MAGO Kit API/type reference. */
export interface WebSearchDefinition {
  readonly id: string
  readonly name: string
  readonly execute: (
    input: WebSearch.ProviderInput,
    context: { readonly signal: AbortSignal },
  ) => Promise<readonly WebSearch.Result[]>
}

/** WebSearchDomain — documented for Open MAGO Kit API/type reference. */
export interface WebSearchDomain extends WebSearchApi {
  readonly transform: Transform<WebSearchEditor>
  readonly reload: () => Promise<void>
}

/** WebSearchEditor — documented for Open MAGO Kit API/type reference. */
export interface WebSearchEditor {
  add(definition: WebSearchDefinition): void
  readonly default: {
    get(): string | false | undefined
    set(selection: string | false): void
  }
}
