/**
 * @file packages/ai/src/providers/mistral.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import type { ProviderPackage } from "../provider-package.js"
import { MistralChat } from "../protocols/mistral-chat.js"
import type { ProviderAuthOption } from "../route/auth-options.js"
import { ProviderID, type ModelID, type RequestOptions } from "../schema/index.js"
import { bearerRouteDefaults, toConfig } from "./settings.js"

/** id — documented for Open MAGO Kit API/type reference. */
export const id = ProviderID.make("mistral")

/** ProviderOptions — documented for Open MAGO Kit API/type reference. */
export type ProviderOptions = MistralChat.ProviderOptionsInput

/** Config — documented for Open MAGO Kit API/type reference. */
export type Config = Omit<RequestOptions, "providerOptions"> &
  ProviderAuthOption<"optional"> & {
    readonly baseURL?: string
    readonly providerOptions?: ProviderOptions
  }

/** Settings — documented for Open MAGO Kit API/type reference. */
export type Settings = ProviderPackage.Settings &
  ProviderOptions & {
    readonly apiKey?: string | false
    readonly baseURL?: string
  }

/** route — documented for Open MAGO Kit API/type reference. */
export const route = MistralChat.route
/** routes — documented for Open MAGO Kit API/type reference. */
export const routes = [route]

/** configure — documented for Open MAGO Kit API/type reference. */
export const configure = (input: Config = {}) => {
  const configured = route.with(bearerRouteDefaults(input, "MISTRAL_API_KEY", MistralChat.DEFAULT_BASE_URL))
  return {
    id,
    model: (modelID: string | ModelID) => configured.model<ProviderOptions>({ id: modelID }),
    configure,
  }
}

/** provider — documented for Open MAGO Kit API/type reference. */
export const provider = configure()

/** model — documented for Open MAGO Kit API/type reference. */
export const model: ProviderPackage.Model<Settings, ProviderOptions> = (modelID, settings) =>
  configure(toConfig(settings)).model(modelID)

export * as Mistral from "./mistral.js"
