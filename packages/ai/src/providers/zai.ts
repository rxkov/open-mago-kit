/**
 * @file packages/ai/src/providers/zai.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import type { ProviderPackage } from "../provider-package.js"
import { ZAIChat } from "../protocols/zai-chat.js"
import { ZAIImages } from "../protocols/zai-images.js"
import { OpenAIChat } from "../protocols/openai-chat.js"
import type { ProviderAuthOption } from "../route/auth-options.js"
import { Route } from "../route/client.js"
import { Endpoint } from "../route/endpoint.js"
import { MediaRoute } from "../route/media.js"
import { ProviderID, type ModelID, type ProviderOptions, type RequestOptions } from "../schema/index.js"
import { bearerRouteDefaults, toConfig } from "./settings.js"

/** id — documented for Open MAGO Kit API/type reference. */
export const id = ProviderID.make("zai")

/** ChatOptionsInput — documented for Open MAGO Kit API/type reference. */
export type ChatOptionsInput = ZAIChat.OptionsInput

/** Config — documented for Open MAGO Kit API/type reference. */
export type Config = Omit<RequestOptions, "providerOptions"> &
  ProviderAuthOption<"optional"> & {
    readonly baseURL?: string
    readonly providerOptions?: ChatOptionsInput
  }

/** Settings — documented for Open MAGO Kit API/type reference. */
export type Settings = ProviderPackage.Settings &
  ChatOptionsInput & {
    readonly apiKey?: string | false
    readonly baseURL?: string
  }

/** export — documented for Open MAGO Kit API/type reference. */
export type { ZAIImageOptions } from "../protocols/zai-images.js"

const chatRoute = Route.make({
  id: "zai-chat",
  provider: id,
  providerMetadataKey: "zai",
  protocol: ZAIChat.protocol,
  endpoint: Endpoint.path("/chat/completions", { baseURL: "https://api.z.ai/api/paas/v4" }),
  framing: OpenAIChat.framing,
})

/** routes — documented for Open MAGO Kit API/type reference. */
export const routes = [chatRoute]

/** configure — documented for Open MAGO Kit API/type reference. */
export const configure = (input: Config = {}) => {
  const defaults = bearerRouteDefaults(input, "ZAI_API_KEY")
  const chat = (modelID: string | ModelID) =>
    chatRoute.with(defaults).model<ChatOptionsInput>({
      id: modelID,
      compatibility: ZAIChat.compatibility,
      capabilities: ZAIChat.capabilities,
    })
  const media = MediaRoute.deployment(input, defaults.auth)
  const image = (modelID: string | ModelID, providerOptions?: ProviderOptions) =>
    ZAIImages.model({ ...media, id: modelID, providerOptions })

  return {
    id,
    model: chat,
    chat,
    image,
    configure,
  }
}

/** provider — documented for Open MAGO Kit API/type reference. */
export const provider = configure()
/** image — documented for Open MAGO Kit API/type reference. */
export const image = provider.image
/** chat — documented for Open MAGO Kit API/type reference. */
export const chat = provider.chat

/** model — documented for Open MAGO Kit API/type reference. */
export const model: ProviderPackage.Model<Settings, ChatOptionsInput> = (modelID, settings) =>
  configure(toConfig(settings)).model(modelID)
/** imageModel — documented for Open MAGO Kit API/type reference. */
export const imageModel = (modelID: string, settings?: Settings) => {
  const input = toConfig(settings)
  return configure(input).image(modelID, input.providerOptions)
}

export * as ZAI from "./zai.js"
