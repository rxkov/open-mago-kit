/**
 * @file packages/ai/src/providers/moonshot.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { Effect, Schema } from "effect"
import type { ProviderPackage } from "../provider-package.js"
import { AnthropicMessages } from "../protocols/anthropic-messages.js"
import { OpenAIChat } from "../protocols/openai-chat.js"
import { OpenResponses } from "../protocols/open-responses.js"
import { ProviderShared } from "../protocols/shared.js"
import type { ProviderAuthOption } from "../route/auth-options.js"
import { Route } from "../route/client.js"
import { Endpoint } from "../route/endpoint.js"
import { Framing } from "../route/framing.js"
import { Protocol } from "../route/protocol.js"
import { ProviderID, type LLMRequest, type ModelID, type RequestOptions } from "../schema/index.js"
import { bearerRouteDefaults, toConfig } from "./settings.js"

/** id — documented for Open MAGO Kit API/type reference. */
export const id = ProviderID.make("moonshotai")

/** ReasoningEffort — documented for Open MAGO Kit API/type reference. */
export type ReasoningEffort = "low" | "high" | "max" | (string & {})

/** ChatOptionsInput — documented for Open MAGO Kit API/type reference. */
export type ChatOptionsInput = {
  /** K3 always reasons; omitted effort uses the model's default. */
  readonly reasoningEffort?: ReasoningEffort
  /** K2.6 supports disabling thinking; K2.7 Code always thinks and preserves reasoning. */
  readonly thinking?: {
    readonly type: "enabled" | "disabled" | (string & {})
    readonly keep?: "all" | (string & {}) | null
  }
}

/** MessagesOptionsInput — documented for Open MAGO Kit API/type reference. */
export type MessagesOptionsInput = {
  readonly effort?: ReasoningEffort
  readonly metadata?: AnthropicMessages.OptionsInput["metadata"]
}

/** ResponsesOptionsInput — documented for Open MAGO Kit API/type reference. */
export type ResponsesOptionsInput = {
  readonly reasoningEffort?: ReasoningEffort
  readonly safetyIdentifier?: string
}

/** Config — documented for Open MAGO Kit API/type reference. */
export type Config = Omit<RequestOptions, "providerOptions"> &
  ProviderAuthOption<"optional"> & {
    /** Overrides the selected API's base URL, including its version prefix. */
    readonly baseURL?: string
    readonly providerOptions?: ChatOptionsInput | MessagesOptionsInput | ResponsesOptionsInput
  }

/** Settings — documented for Open MAGO Kit API/type reference. */
export type Settings<Options = ChatOptionsInput> = ProviderPackage.Settings &
  Options & {
    readonly apiKey?: string | false
    readonly baseURL?: string
  }

const ChatOptions = Schema.Struct({
  reasoningEffort: Schema.optional(Schema.String),
  thinking: Schema.optional(
    Schema.Struct({ type: Schema.String, keep: Schema.optional(Schema.NullOr(Schema.String)) }),
  ),
})

const chatProtocol = Protocol.make({
  id: "moonshot-chat",
  body: {
    schema: Schema.Struct({ ...OpenAIChat.bodyFields, thinking: ChatOptions.fields.thinking }),
    from: Effect.fn("Moonshot.chatFromRequest")(function* (request: LLMRequest) {
      const options = yield* ProviderShared.validateWith(Schema.decodeUnknownEffect(ChatOptions))(
        request.providerOptions ?? {},
      )
      return { ...(yield* OpenAIChat.protocol.body.from(request)), thinking: options.thinking }
    }),
  },
  stream: OpenAIChat.protocol.stream,
})

const chatRoute = Route.make({
  id: "moonshot-chat",
  provider: id,
  providerMetadataKey: "moonshot",
  protocol: chatProtocol,
  endpoint: Endpoint.path("/chat/completions", { baseURL: "https://api.moonshot.ai/v1" }),
  framing: OpenAIChat.framing,
})

const messagesRoute = Route.make({
  id: "moonshot-messages",
  provider: id,
  providerMetadataKey: "moonshot",
  protocol: AnthropicMessages.protocol,
  endpoint: Endpoint.path("/messages", { baseURL: "https://api.moonshot.ai/anthropic/v1" }),
  framing: AnthropicMessages.framing,
})

const responsesRoute = Route.make({
  id: "moonshot-responses",
  provider: id,
  providerMetadataKey: "moonshot",
  protocol: OpenResponses.protocol,
  endpoint: Endpoint.path("/responses", { baseURL: "https://api.moonshot.ai/v1" }),
  framing: Framing.sse,
})

/** routes — documented for Open MAGO Kit API/type reference. */
export const routes = [chatRoute, messagesRoute, responsesRoute]

/** configure — documented for Open MAGO Kit API/type reference. */
export const configure = (input: Config = {}) => {
  const defaults = bearerRouteDefaults(input, ["MOONSHOT_API_KEY", "MOONSHOTAI_API_KEY"])
  const chat = (modelID: string | ModelID) =>
    chatRoute.with(defaults).model<ChatOptionsInput>({
      id: modelID,
      compatibility: {
        maxTokensField: "max_tokens",
        sanitizer: "moonshot",
        reasoningField: "reasoning_content",
      },
      capabilities: { tools: { strict: false }, promptCacheKey: true },
    })
  const messages = (modelID: string | ModelID) =>
    messagesRoute.with(defaults).model<MessagesOptionsInput>({
      id: modelID,
      compatibility: { requireSignature: false, sanitizer: "moonshot" },
    })
  const responses = (modelID: string | ModelID) =>
    responsesRoute
      .with(defaults)
      .model<ResponsesOptionsInput>({ id: modelID, compatibility: { sanitizer: "moonshot" } })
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

export * as Moonshot from "./moonshot.js"
