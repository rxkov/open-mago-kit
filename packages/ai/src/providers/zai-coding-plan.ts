/**
 * @file packages/ai/src/providers/zai-coding-plan.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import type { ProviderPackage } from "../provider-package.js"
import { AnthropicMessages } from "../protocols/anthropic-messages.js"
import { OpenAIChat } from "../protocols/openai-chat.js"
import { OpenResponses } from "../protocols/open-responses.js"
import { ZAIChat } from "../protocols/zai-chat.js"
import { ZAIMessages } from "../protocols/zai-messages.js"
import type { ProviderAuthOption } from "../route/auth-options.js"
import { Route } from "../route/client.js"
import { Endpoint } from "../route/endpoint.js"
import { Framing } from "../route/framing.js"
import { ProviderID, type ModelID, type RequestOptions } from "../schema/index.js"
import { bearerRouteDefaults, toConfig } from "./settings.js"

/** id — documented for Open MAGO Kit API/type reference. */
export const id = ProviderID.make("zai-coding-plan")

/** ChatOptionsInput — documented for Open MAGO Kit API/type reference. */
export type ChatOptionsInput = ZAIChat.OptionsInput
/** MessagesOptionsInput — documented for Open MAGO Kit API/type reference. */
export type MessagesOptionsInput = ZAIMessages.OptionsInput
/** ResponsesOptionsInput — documented for Open MAGO Kit API/type reference. */
export type ResponsesOptionsInput = { readonly reasoningEffort?: ZAIChat.ReasoningEffort }

/** Config — documented for Open MAGO Kit API/type reference. */
export type Config = Omit<RequestOptions, "providerOptions"> &
  ProviderAuthOption<"optional"> & {
    /** Overrides the selected API's complete base URL. */
    readonly baseURL?: string
    readonly providerOptions?: ChatOptionsInput | MessagesOptionsInput | ResponsesOptionsInput
  }

/** Settings — documented for Open MAGO Kit API/type reference. */
export type Settings<Options = ChatOptionsInput> = ProviderPackage.Settings &
  Options & {
    readonly apiKey?: string | false
    readonly baseURL?: string
  }

const chatRoute = Route.make({
  id: "zai-coding-chat",
  provider: id,
  providerMetadataKey: "zai",
  protocol: ZAIChat.protocol,
  endpoint: Endpoint.path("/chat/completions", { baseURL: "https://api.z.ai/api/coding/paas/v4" }),
  framing: OpenAIChat.framing,
})
const messagesRoute = Route.make({
  id: "zai-coding-messages",
  provider: id,
  providerMetadataKey: "zai",
  protocol: ZAIMessages.protocol,
  endpoint: Endpoint.path("/messages", { baseURL: "https://api.z.ai/api/anthropic/v1" }),
  framing: AnthropicMessages.framing,
  headers: () => ({ "anthropic-version": "2023-06-01" }),
})
const responsesRoute = Route.make({
  id: "zai-coding-responses",
  provider: id,
  providerMetadataKey: "zai",
  protocol: OpenResponses.protocol,
  endpoint: Endpoint.path("/responses", { baseURL: "https://api.z.ai/api/v1" }),
  framing: Framing.sse,
})

/** routes — documented for Open MAGO Kit API/type reference. */
export const routes = [chatRoute, messagesRoute, responsesRoute]

/** configure — documented for Open MAGO Kit API/type reference. */
export const configure = (input: Config = {}) => {
  const defaults = bearerRouteDefaults(input, "ZAI_API_KEY")
  const chat = (modelID: string | ModelID) =>
    chatRoute.with(defaults).model<ChatOptionsInput>({
      id: modelID,
      compatibility: ZAIChat.compatibility,
      capabilities: ZAIChat.capabilities,
    })
  const messages = (modelID: string | ModelID) =>
    messagesRoute
      .with(defaults)
      .model<MessagesOptionsInput>({ id: modelID, compatibility: { requireSignature: false } })
  const responses = (modelID: string | ModelID) =>
    responsesRoute.with(defaults).model<ResponsesOptionsInput>({ id: modelID })
  return { id, model: chat, chat, messages, responses, configure }
}

/** provider — documented for Open MAGO Kit API/type reference. */
export const provider = configure()
/** chat — documented for Open MAGO Kit API/type reference. */
export const chat = provider.chat
/** messages — documented for Open MAGO Kit API/type reference. */
export const messages = provider.messages
/** responses — documented for Open MAGO Kit API/type reference. */
export const responses = provider.responses

/** model — documented for Open MAGO Kit API/type reference. */
export const model: ProviderPackage.Model<Settings, ChatOptionsInput> = (modelID, settings) =>
  configure(toConfig(settings)).model(modelID)

export * as ZAICodingPlan from "./zai-coding-plan.js"
