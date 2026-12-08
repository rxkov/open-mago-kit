/**
 * @file packages/ai/src/providers/anthropic-compatible.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import type { ProviderPackage } from "../provider-package.js"
import { AnthropicMessages } from "../protocols/anthropic-messages.js"
import { Auth } from "../route/auth.js"
import { AuthOptions, type ProviderAuthOption } from "../route/auth-options.js"
import { ProviderConfigurationError, ProviderID, type ModelID, type RequestOptions } from "../schema/index.js"

/** AnthropicOptionsInput — documented for Open MAGO Kit API/type reference. */
export type AnthropicOptionsInput = AnthropicMessages.OptionsInput
/** AnthropicProviderOptionsInput — documented for Open MAGO Kit API/type reference. */
export type AnthropicProviderOptionsInput = AnthropicMessages.ProviderOptionsInput
/** AnthropicThinkingInput — documented for Open MAGO Kit API/type reference. */
export type AnthropicThinkingInput = AnthropicMessages.ThinkingInput

/** id — documented for Open MAGO Kit API/type reference. */
export const id = ProviderID.make("anthropic-compatible")

/** Config — documented for Open MAGO Kit API/type reference. */
export type Config = RequestOptions &
  ProviderAuthOption<"optional"> & {
    readonly provider?: string
    readonly baseURL: string
    readonly providerOptions?: AnthropicMessages.ProviderOptionsInput
  }

/** Settings — documented for Open MAGO Kit API/type reference. */
export type Settings = ProviderPackage.Settings &
  AnthropicMessages.ProviderOptionsInput &
  (
    | { readonly apiKey?: string | false; readonly authToken?: never }
    | { readonly apiKey?: never; readonly authToken?: string }
  ) & {
    readonly baseURL: string
    readonly provider?: string
  }

const compatibleRoute = AnthropicMessages.route.with({ id: "anthropic-compatible-messages", provider: id })
/** routes — documented for Open MAGO Kit API/type reference. */
export const routes = [compatibleRoute]

const auth = (input: ProviderAuthOption<"optional">) => AuthOptions.apiKey(input, [], Auth.header("x-api-key"))

/** configure — documented for Open MAGO Kit API/type reference. */
export const configure = (input: Config) => {
  const provider = input.provider ?? "anthropic-compatible"
  if (!input.baseURL)
    throw new ProviderConfigurationError({
      provider: ProviderID.make(provider),
      message: "Anthropic-compatible providers require a baseURL",
    })
  const { provider: _, baseURL, apiKey: _apiKey, auth: _auth, ...rest } = input
  const route = (provider === "anthropic" ? AnthropicMessages.route : compatibleRoute).with({
    ...rest,
    provider,
    endpoint: { baseURL },
    auth: auth(input),
  })
  return {
    id: ProviderID.make(provider),
    model: (modelID: string | ModelID) => route.model<AnthropicMessages.ProviderOptionsInput>({ id: modelID }),
    configure,
  }
}

/** provider — documented for Open MAGO Kit API/type reference. */
export const provider = {
  id,
  configure,
}

/** model — documented for Open MAGO Kit API/type reference. */
export const model: ProviderPackage.Model<Settings, AnthropicMessages.ProviderOptionsInput> = (
  modelID,
  { apiKey, authToken, baseURL, body, headers, provider, ...providerOptions },
) => {
  if (apiKey !== undefined && authToken !== undefined)
    throw new ProviderConfigurationError({
      provider: ProviderID.make(provider ?? id),
      message: "Anthropic-compatible apiKey cannot be combined with authToken",
    })
  return configure({
    ...(authToken === undefined ? { apiKey: apiKey } : { auth: Auth.bearer(authToken) }),
    baseURL,
    headers,
    http: body === undefined ? undefined : { body },
    provider,
    providerOptions,
  }).model(modelID)
}

export * as AnthropicCompatible from "./anthropic-compatible.js"
