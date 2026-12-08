/**
 * @file packages/ai/src/providers/anthropic.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { Auth } from "../route/auth.js"
import { AuthOptions, type ProviderAuthOption } from "../route/auth-options.js"
import type { ProviderPackage } from "../provider-package.js"
import { ProviderConfigurationError, ProviderID, type ModelID, type RequestOptions } from "../schema/index.js"
import { AnthropicMessages } from "../protocols/anthropic-messages.js"
import { AnthropicCompatible } from "./anthropic-compatible.js"

/** AnthropicOptionsInput — documented for Open MAGO Kit API/type reference. */
export type AnthropicOptionsInput = AnthropicMessages.OptionsInput
/** AnthropicProviderOptionsInput — documented for Open MAGO Kit API/type reference. */
export type AnthropicProviderOptionsInput = AnthropicMessages.ProviderOptionsInput
/** AnthropicThinkingInput — documented for Open MAGO Kit API/type reference. */
export type AnthropicThinkingInput = AnthropicMessages.ThinkingInput

/** id — documented for Open MAGO Kit API/type reference. */
export const id = ProviderID.make("anthropic")

/** routes — documented for Open MAGO Kit API/type reference. */
export const routes = [AnthropicMessages.route]

/** Config — documented for Open MAGO Kit API/type reference. */
export type Config = RequestOptions &
  ProviderAuthOption<"optional"> & {
    readonly baseURL?: string
    readonly providerOptions?: AnthropicMessages.ProviderOptionsInput
  }

/** Settings — documented for Open MAGO Kit API/type reference. */
export type Settings = ProviderPackage.Settings &
  AnthropicMessages.ProviderOptionsInput &
  (
    | { readonly apiKey?: string | false; readonly authToken?: never }
    | { readonly apiKey?: never; readonly authToken?: string }
  ) & {
    readonly baseURL?: string
  }

const auth = (options: ProviderAuthOption<"optional">) =>
  AuthOptions.apiKey(options, "ANTHROPIC_API_KEY", Auth.header("x-api-key"))

/** configure — documented for Open MAGO Kit API/type reference. */
export const configure = (input: Config = {}) => {
  const { apiKey: _, auth: _auth, baseURL, ...rest } = input
  const compatible = AnthropicCompatible.configure({
    ...rest,
    auth: auth(input),
    baseURL: baseURL ?? AnthropicMessages.DEFAULT_BASE_URL,
    provider: id,
  })
  return {
    id,
    model: (modelID: string | ModelID) => compatible.model(modelID),
    configure,
  }
}

/** provider — documented for Open MAGO Kit API/type reference. */
export const provider = configure()
/** model — documented for Open MAGO Kit API/type reference. */
export const model: ProviderPackage.Model<Settings, AnthropicMessages.ProviderOptionsInput> = (
  modelID,
  { apiKey, authToken, baseURL, body, headers, ...providerOptions }: Settings = {},
) => {
  if (apiKey !== undefined && authToken !== undefined)
    throw new ProviderConfigurationError({
      provider: id,
      message: "Anthropic apiKey cannot be combined with authToken",
    })
  return configure({
    ...(authToken === undefined ? { apiKey: apiKey } : { auth: Auth.bearer(authToken) }),
    baseURL,
    headers,
    http: body === undefined ? undefined : { body },
    providerOptions,
  }).model(modelID)
}
