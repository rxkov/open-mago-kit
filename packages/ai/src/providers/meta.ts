/**
 * @file packages/ai/src/providers/meta.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import type { ProviderPackage } from "../provider-package.js"
import { OpenAIChat } from "../protocols/openai-chat.js"
import { AnthropicMessages } from "../protocols/anthropic-messages.js"
import { MetaResponses } from "../protocols/meta-responses.js"
import { MetaMessages } from "../protocols/meta-messages.js"
import { MetaImages } from "../protocols/meta-images.js"
import type { ProviderAuthOption } from "../route/auth-options.js"
import { Route } from "../route/client.js"
import { Endpoint } from "../route/endpoint.js"
import { MediaRoute } from "../route/media.js"
import { ProviderID, ToolDefinition, type ModelID, type OpenString, type RequestOptions } from "../schema/index.js"
import type { OpenResponsesProviderOptionsInput } from "./open-responses-options.js"
import { bearerRouteDefaults, toConfig } from "./settings.js"

/** id — documented for Open MAGO Kit API/type reference. */
export const id = ProviderID.make("meta")
const baseURL = "https://api.meta.ai/v1"

/** ProviderOptionsInput — documented for Open MAGO Kit API/type reference. */
export type ProviderOptionsInput = OpenResponsesProviderOptionsInput &
  Pick<AnthropicMessages.OptionsInput, "thinking" | "effort">
/** MessagesOptionsInput — documented for Open MAGO Kit API/type reference. */
export type MessagesOptionsInput = Pick<
  AnthropicMessages.OptionsInput,
  "thinking" | "effort" | "outputConfig" | "output_config" | "serviceTier" | "service_tier" | "metadata"
> & { readonly [key: string]: unknown }
/** ImageOptions — documented for Open MAGO Kit API/type reference. */
export type ImageOptions = MetaImages.ImageOptions

/** WebSearchOptions — documented for Open MAGO Kit API/type reference. */
export interface WebSearchOptions {
  readonly searchContextSize?: "low" | "medium" | "high" | (string & {})
  readonly userLocation?: {
    readonly city?: string
    readonly region?: string
    readonly country?: string
    readonly timezone?: string
  }
}

/** webSearch — documented for Open MAGO Kit API/type reference. */
export const webSearch = (options: WebSearchOptions = {}) =>
  ToolDefinition.make({
    name: "web_search",
    description: "Search the web with Meta's hosted search tool.",
    inputSchema: { type: "object", properties: {}, additionalProperties: false },
    native: {
      meta: {
        type: "web_search",
        search_context_size: options.searchContextSize,
        user_location:
          options.userLocation === undefined ? undefined : { type: "approximate", ...options.userLocation },
      },
    },
  })

/** ImageGenerationOptions — documented for Open MAGO Kit API/type reference. */
export interface ImageGenerationOptions {
  readonly size?: string
  readonly outputFormat?: OpenString<"webp" | "png" | "jpeg">
  readonly reasoningStrength?: OpenString<"low" | "high">
  readonly enableImageSearch?: boolean
  readonly enableWebSearch?: boolean
  readonly enableShell?: boolean
}

/** imageGeneration — documented for Open MAGO Kit API/type reference. */
export const imageGeneration = (options: ImageGenerationOptions = {}) =>
  ToolDefinition.make({
    name: "image_generation",
    description: "Generate or edit an image with Muse Image.",
    inputSchema: { type: "object", properties: {}, additionalProperties: false },
    native: {
      meta: {
        type: "image_generation",
        size: options.size,
        output_format: options.outputFormat,
        reasoning_strength: options.reasoningStrength,
        enable_image_search: options.enableImageSearch,
        enable_web_search: options.enableWebSearch,
        enable_shell: options.enableShell,
      },
    },
  })

/** Config — documented for Open MAGO Kit API/type reference. */
export type Config = Omit<RequestOptions, "providerOptions"> &
  ProviderAuthOption<"optional"> & {
    readonly baseURL?: string
    readonly providerOptions?: ProviderOptionsInput
  }

/** Settings — documented for Open MAGO Kit API/type reference. */
export type Settings = ProviderPackage.Settings &
  ProviderOptionsInput & {
    readonly apiKey?: string | false
    readonly baseURL?: string
  }

const responsesRoute = Route.make({
  id: "meta-responses",
  provider: id,
  providerMetadataKey: "meta",
  protocol: MetaResponses.protocol,
  endpoint: Endpoint.path("/responses", { baseURL }),
  // Meta Responses does not support WebSocket upgrades; always use HTTP/SSE.
  transport: MetaResponses.httpTransport,
  options: { providerOptions: { store: false, include: ["reasoning.encrypted_content"] } },
})

const chatRoute = Route.make({
  id: "meta-chat",
  provider: id,
  providerMetadataKey: "meta",
  protocol: OpenAIChat.protocol,
  endpoint: Endpoint.path("/chat/completions", { baseURL }),
  framing: OpenAIChat.framing,
})

const messagesRoute = Route.make({
  id: "meta-messages",
  provider: id,
  providerMetadataKey: "meta",
  protocol: MetaMessages.protocol,
  endpoint: Endpoint.path("/messages", { baseURL }),
  framing: AnthropicMessages.framing,
  options: { providerOptions: { thinking: { type: "adaptive", display: "omitted" } } },
})

/** routes — documented for Open MAGO Kit API/type reference. */
export const routes = [responsesRoute, chatRoute, messagesRoute]

/** configure — documented for Open MAGO Kit API/type reference. */
export const configure = (input: Config = {}) => {
  const options = bearerRouteDefaults(input, "META_API_KEY", baseURL)
  const configuredResponses = responsesRoute.with(options)
  const configuredChat = chatRoute.with(options)
  const configuredMessages = messagesRoute.with(options)
  const responses = (modelID: string | ModelID) =>
    configuredResponses.model<OpenResponsesProviderOptionsInput>({ id: modelID })
  const chat = (modelID: string | ModelID) =>
    configuredChat.model<OpenResponsesProviderOptionsInput>({
      id: modelID,
      compatibility: { maxTokensField: "max_completion_tokens" },
      capabilities: { promptCacheKey: true },
    })
  const messages = (modelID: string | ModelID) =>
    configuredMessages.model<MessagesOptionsInput>({
      id: modelID,
    })
  const media = MediaRoute.deployment(input, options.auth)
  const image = (modelID: string | ModelID) => MetaImages.model({ ...media, id: modelID })
  return { id, model: responses, responses, chat, messages, image, configure }
}

/** provider — documented for Open MAGO Kit API/type reference. */
export const provider = configure()
/** responses — documented for Open MAGO Kit API/type reference. */
export const responses = provider.responses
/** chat — documented for Open MAGO Kit API/type reference. */
export const chat = provider.chat
/** messages — documented for Open MAGO Kit API/type reference. */
export const messages = provider.messages
/** image — documented for Open MAGO Kit API/type reference. */
export const image = provider.image

/** model — documented for Open MAGO Kit API/type reference. */
export const model: ProviderPackage.Model<Settings, OpenResponsesProviderOptionsInput> = (modelID, settings) =>
  configure(toConfig(settings)).responses(modelID)

/** chatModel — documented for Open MAGO Kit API/type reference. */
export const chatModel: ProviderPackage.Model<Settings, OpenResponsesProviderOptionsInput> = (modelID, settings) =>
  configure(toConfig(settings)).chat(modelID)

/** messagesModel — documented for Open MAGO Kit API/type reference. */
export const messagesModel: ProviderPackage.Model<Settings, MessagesOptionsInput> = (modelID, settings) =>
  configure(toConfig(settings)).messages(modelID)

/** imageModel — documented for Open MAGO Kit API/type reference. */
export const imageModel = (modelID: string, settings?: Settings) => configure(toConfig(settings)).image(modelID)

export * as Meta from "./meta.js"
