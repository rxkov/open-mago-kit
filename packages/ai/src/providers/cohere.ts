/**
 * @file packages/ai/src/providers/cohere.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { CohereChat } from "../protocols/cohere-chat.js"
import { OpenAIChat } from "../protocols/openai-chat.js"
import { OpenAIEmbeddings } from "../protocols/openai-embeddings.js"
import { Route } from "../route/client.js"
import { Endpoint } from "../route/endpoint.js"
import type { ProviderAuthOption } from "../route/auth-options.js"
import { mergeTransport, ProviderID, type ModelID, type OpenString, type RequestOptions } from "../schema/index.js"
import type { ProviderPackage } from "../provider-package.js"
import { bearerRouteDefaults, toConfig } from "./settings.js"

/** id — documented for Open MAGO Kit API/type reference. */
export const id = ProviderID.make("cohere")
const COMPATIBILITY_BASE_URL = "https://api.cohere.ai/compatibility/v1"
/** ChatOptionsInput — documented for Open MAGO Kit API/type reference. */
export type ChatOptionsInput = { readonly reasoningEffort?: OpenString<"none" | "high"> }
/** ProviderOptions — documented for Open MAGO Kit API/type reference. */
export type ProviderOptions = CohereChat.ProviderOptionsInput & ChatOptionsInput
/** Config — documented for Open MAGO Kit API/type reference. */
export type Config = Omit<RequestOptions, "providerOptions"> &
  ProviderAuthOption<"optional"> & {
    readonly baseURL?: string
    readonly providerOptions?: ProviderOptions
  }
/** Settings — documented for Open MAGO Kit API/type reference. */
export type Settings<Options = CohereChat.ProviderOptionsInput> = ProviderPackage.Settings &
  Options & { readonly apiKey?: string | false; readonly baseURL?: string }

/** route — documented for Open MAGO Kit API/type reference. */
export const route = CohereChat.route
/** chatRoute — documented for Open MAGO Kit API/type reference. */
export const chatRoute = Route.make({
  id: "cohere-chat-completions",
  provider: id,
  providerMetadataKey: "cohere",
  protocol: OpenAIChat.protocol,
  endpoint: Endpoint.path("/chat/completions", { baseURL: COMPATIBILITY_BASE_URL }),
  framing: OpenAIChat.framing,
})
/** routes — documented for Open MAGO Kit API/type reference. */
export const routes = [route, chatRoute]

/** configure — documented for Open MAGO Kit API/type reference. */
export const configure = (input: Config = {}) => {
  const options = bearerRouteDefaults(input, "COHERE_API_KEY", CohereChat.DEFAULT_BASE_URL)
  const native = route.with(options)
  const compatibility = { ...options, endpoint: { baseURL: input.baseURL ?? COMPATIBILITY_BASE_URL } }
  const chat = chatRoute.with(compatibility)
  const embeddingRoute = OpenAIEmbeddings.route.with({
    provider: id,
    endpoint: compatibility.endpoint,
    auth: options.auth,
    ...mergeTransport(input),
  })
  return {
    id,
    model: (modelID: string | ModelID) => native.model<CohereChat.ProviderOptionsInput>({ id: modelID }),
    chat: (modelID: string | ModelID) =>
      chat.model<ChatOptionsInput>({
        id: modelID,
        compatibility: {
          maxTokensField: "max_tokens",
          reasoningField: "reasoning_content",
        },
        capabilities: { tools: { strict: false } },
      }),
    /** Embeddings through the OpenAI-compatible API; the native `/v2/embed` API is not wired up. */
    embedding: (modelID: string | ModelID, providerOptions?: Readonly<Record<string, unknown>>) =>
      embeddingRoute.model({ id: modelID, providerOptions }),
    configure,
  }
}
/** provider — documented for Open MAGO Kit API/type reference. */
export const provider = configure()
/** chat — documented for Open MAGO Kit API/type reference. */
export const chat = provider.chat
/** embedding — documented for Open MAGO Kit API/type reference. */
export const embedding = provider.embedding
/** model — documented for Open MAGO Kit API/type reference. */
export const model: ProviderPackage.Model<Settings, CohereChat.ProviderOptionsInput> = (modelID, settings) =>
  configure(toConfig(settings)).model(modelID)
/** embeddingModel — documented for Open MAGO Kit API/type reference. */
export const embeddingModel = (modelID: string, settings?: Settings<Readonly<Record<string, unknown>>>) => {
  const input = toConfig(settings)
  return configure(input).embedding(modelID, input.providerOptions)
}
export * as Cohere from "./cohere.js"
