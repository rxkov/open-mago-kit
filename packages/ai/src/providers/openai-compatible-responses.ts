/**
 * @file packages/ai/src/providers/openai-compatible-responses.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import type { ProviderPackage } from "../provider-package.js"
import { OpenAICompatibleResponses } from "../protocols/openai-compatible-responses.js"
import { AuthOptions, type ProviderAuthOption } from "../route/auth-options.js"
import { ProviderID, type ModelID, type RequestOptions } from "../schema/index.js"
import type { OpenResponsesProviderOptionsInput } from "./open-responses-options.js"
import { toConfig } from "./settings.js"

/** export — documented for Open MAGO Kit API/type reference. */
export type { OpenResponsesOptionsInput, OpenResponsesProviderOptionsInput } from "./open-responses-options.js"

/** id — documented for Open MAGO Kit API/type reference. */
export const id = ProviderID.make("openai-compatible")

/** Config — documented for Open MAGO Kit API/type reference. */
export type Config = RequestOptions &
  ProviderAuthOption<"optional"> & {
    readonly provider?: string
    readonly baseURL: string
    readonly providerOptions?: OpenResponsesProviderOptionsInput
  }

/** Settings — documented for Open MAGO Kit API/type reference. */
export type Settings = ProviderPackage.Settings &
  OpenResponsesProviderOptionsInput & {
    readonly apiKey?: string | false
    readonly baseURL: string
    readonly provider?: string
  }

/** routes — documented for Open MAGO Kit API/type reference. */
export const routes = [OpenAICompatibleResponses.route]

/** configure — documented for Open MAGO Kit API/type reference. */
export const configure = (input: Config) => {
  const provider = input.provider ?? "openai-compatible"
  const { provider: _, baseURL, apiKey: _apiKey, auth: _auth, ...rest } = input
  const route = OpenAICompatibleResponses.route.with({
    ...rest,
    provider,
    endpoint: { baseURL },
    auth: AuthOptions.bearer(input, []),
  })
  return {
    id: ProviderID.make(provider),
    model: (modelID: string | ModelID) => route.model<OpenResponsesProviderOptionsInput>({ id: modelID }),
    configure,
  }
}

/** provider — documented for Open MAGO Kit API/type reference. */
export const provider = {
  id,
  configure,
}

/** model — documented for Open MAGO Kit API/type reference. */
export const model: ProviderPackage.Model<Settings, OpenResponsesProviderOptionsInput> = (
  modelID,
  { provider, ...settings },
) => configure({ ...toConfig(settings), provider }).model(modelID)
