/**
 * @file packages/ai/src/providers/openai.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { AuthOptions, type ProviderAuthOption } from "../route/auth-options.js"
import type { Route, CompactionOperations } from "../route/client.js"
import { MediaRoute } from "../route/media.js"
import type { ProviderPackage } from "../provider-package.js"
import {
  mergeTransport,
  ProviderID,
  ToolDefinition,
  type ModelID,
  type OpenString,
  type ProviderOptions,
  type RequestOptions,
} from "../schema/index.js"
import * as OpenAIChat from "../protocols/openai-chat.js"
import * as OpenAIResponses from "../protocols/openai-responses.js"
import { withOpenAIOptions, type OpenAIProviderOptionsInput } from "./openai-options.js"
import { OpenAIImages } from "../protocols/openai-images.js"
import { OpenAISpeech } from "../protocols/openai-speech.js"
import { OpenAITranscription } from "../protocols/openai-transcription.js"
import { OpenAIDecisions, type OptionsInput as OpenAIDecisionOptionsInput } from "../protocols/openai-decisions.js"
import { OpenAIEmbeddings, type OptionsInput as OpenAIEmbeddingOptionsInput } from "../protocols/openai-embeddings.js"

/** export — documented for Open MAGO Kit API/type reference. */
export type { OpenAIOptionsInput, OpenAIResponseIncludable, OpenAIServiceTier } from "./openai-options.js"
/** export — documented for Open MAGO Kit API/type reference. */
export type { OpenAIImageOptions } from "../protocols/openai-images.js"
/** export — documented for Open MAGO Kit API/type reference. */
export type { OpenAISpeechOptions } from "../protocols/openai-speech.js"
/** export — documented for Open MAGO Kit API/type reference. */
export type { OpenAITranscriptionOptions } from "../protocols/openai-transcription.js"
/** export — documented for Open MAGO Kit API/type reference. */
export type { OptionsInput as OpenAIDecisionOptions } from "../protocols/openai-decisions.js"
/** export — documented for Open MAGO Kit API/type reference. */
export type { OptionsInput as OpenAIEmbeddingOptions } from "../protocols/openai-embeddings.js"

/** id — documented for Open MAGO Kit API/type reference. */
export const id = ProviderID.make("openai")

/** routes — documented for Open MAGO Kit API/type reference. */
export const routes = [OpenAIResponses.route, OpenAIChat.route]

// This provider facade wraps the lower-level Responses and Chat model factories
// with OpenAI-specific conveniences: typed options, API-key sugar, env fallback,
// and default option normalization.
/** Config — documented for Open MAGO Kit API/type reference. */
export type Config = RequestOptions &
  ProviderAuthOption<"optional"> & {
    readonly baseURL?: string
    readonly queryParams?: Record<string, string>
    readonly providerOptions?: OpenAIProviderOptionsInput
  }

/** ImageGenerationOptions — documented for Open MAGO Kit API/type reference. */
export interface ImageGenerationOptions {
  readonly action?: OpenString<"auto" | "generate" | "edit">
  readonly background?: OpenString<"auto" | "opaque" | "transparent">
  readonly inputFidelity?: OpenString<"low" | "high">
  readonly outputCompression?: number
  readonly outputFormat?: OpenString<"png" | "jpeg" | "webp">
  readonly partialImages?: number
  readonly quality?: OpenString<"auto" | "low" | "medium" | "high" | "standard" | "hd">
  readonly size?: OpenString<
    "auto" | "256x256" | "512x512" | "1024x1024" | "1536x1024" | "1024x1536" | "1792x1024" | "1024x1792"
  >
}

/** imageGeneration — documented for Open MAGO Kit API/type reference. */
export const imageGeneration = (options: ImageGenerationOptions = {}) =>
  ToolDefinition.make({
    name: "image_generation",
    description: "Generate or edit an image using OpenAI's hosted image generation tool.",
    inputSchema: { type: "object", properties: {}, additionalProperties: false },
    native: {
      openai: {
        type: "image_generation",
        action: options.action,
        background: options.background,
        input_fidelity: options.inputFidelity,
        output_compression: options.outputCompression,
        output_format: options.outputFormat,
        partial_images: options.partialImages,
        quality: options.quality,
        size: options.size,
      },
    },
  })

/** Settings — documented for Open MAGO Kit API/type reference. */
export type Settings = ProviderPackage.Settings &
  OpenAIProviderOptionsInput & {
    readonly apiKey?: string | false
    readonly baseURL?: string
    readonly organization?: string
    readonly project?: string
    readonly queryParams?: Readonly<Record<string, string>>
  }

const auth = (options: ProviderAuthOption<"optional">) => AuthOptions.bearer(options, "OPENAI_API_KEY")

const defaults = (input: Config) => {
  const { apiKey: _, auth: _auth, baseURL: _baseURL, queryParams: _queryParams, ...rest } = input
  return rest
}

const configuredRoute = <Body, Prepared, Compact extends CompactionOperations | undefined>(
  route: Route<Body, Prepared, Compact>,
  input: Config,
) =>
  route.with({
    auth: auth(input),
    endpoint: { baseURL: input.baseURL, query: input.queryParams },
  })

/** configure — documented for Open MAGO Kit API/type reference. */
export const configure = (input: Config = {}) => {
  const responsesRoute = configuredRoute(OpenAIResponses.route, input)
  const chatRoute = configuredRoute(OpenAIChat.route, input)
  const modelDefaults = defaults(input)
  const responses = (id: string | ModelID) =>
    responsesRoute.with(withOpenAIOptions(id, modelDefaults)).model<OpenAIProviderOptionsInput>({ id })
  const chat = (id: string | ModelID) =>
    chatRoute.with(withOpenAIOptions(id, modelDefaults)).model<OpenAIProviderOptionsInput>({
      id,
      capabilities: { promptCacheKey: true },
    })
  const media = MediaRoute.deployment(
    { ...mergeTransport(input, { http: { query: input.queryParams } }), baseURL: input.baseURL },
    auth(input),
  )
  // The ChatGPT backend (ChatGPT sign-in) rejects multipart image edits with "Unsupported content type".
  const imageInput = media.baseURL?.startsWith("https://chatgpt.com/") ? "json-edits" : undefined
  const image = (modelID: string | ModelID, providerOptions?: ProviderOptions) =>
    OpenAIImages.model({ ...media, id: modelID, providerOptions, imageInput })
  const speech = (modelID: string | ModelID) => OpenAISpeech.model({ ...media, id: modelID })
  const transcription = (modelID: string | ModelID) => OpenAITranscription.model({ ...media, id: modelID })
  const decisionRoute = OpenAIDecisions.route.with({
    endpoint: { baseURL: media.baseURL },
    auth: media.auth,
    ...media.transport,
  })
  const decision = (modelID: string | ModelID, providerOptions?: ProviderOptions) =>
    decisionRoute.model<OpenAIDecisionOptionsInput>({ id: modelID, providerOptions })
  const embeddingRoute = OpenAIEmbeddings.route.with({
    endpoint: { baseURL: media.baseURL },
    auth: media.auth,
    ...media.transport,
  })
  const embedding = (modelID: string | ModelID, providerOptions?: ProviderOptions) =>
    embeddingRoute.model<OpenAIEmbeddingOptionsInput>({ id: modelID, providerOptions })

  return {
    id,
    model: responses,
    responses,
    chat,
    image,
    speech,
    transcription,
    decision,
    embedding,
    configure,
  }
}

/** provider — documented for Open MAGO Kit API/type reference. */
export const provider = configure()

const config = ({
  apiKey,
  baseURL,
  body,
  headers: given,
  organization,
  project,
  queryParams,
  ...providerOptions
}: Settings = {}): Config => {
  const headers = {
    ...(organization === undefined ? {} : { "OpenAI-Organization": organization }),
    ...(project === undefined ? {} : { "OpenAI-Project": project }),
    ...given,
  }
  return {
    apiKey,
    baseURL,
    headers: Object.keys(headers).length === 0 ? undefined : headers,
    http: body === undefined ? undefined : { body },
    providerOptions,
    queryParams,
  }
}

/** model — documented for Open MAGO Kit API/type reference. */
export const model: ProviderPackage.Model<
  Settings,
  OpenAIProviderOptionsInput,
  typeof OpenAIResponses.route.compact
> = (modelID, settings) => {
  return configure(config(settings)).responses(modelID)
}

/** chatModel — documented for Open MAGO Kit API/type reference. */
export const chatModel: ProviderPackage.Model<Settings, OpenAIProviderOptionsInput> = (modelID, settings) =>
  configure(config(settings)).chat(modelID)
/** imageModel — documented for Open MAGO Kit API/type reference. */
export const imageModel = (modelID: string, settings?: Settings) => {
  const input = config(settings)
  return configure(input).image(modelID, input.providerOptions)
}
/** decisionModel — documented for Open MAGO Kit API/type reference. */
export const decisionModel = (modelID: string, settings?: Settings) => {
  const input = config(settings)
  return configure(input).decision(modelID, input.providerOptions)
}
/** embeddingModel — documented for Open MAGO Kit API/type reference. */
export const embeddingModel = (modelID: string, settings?: Settings) => {
  const input = config(settings)
  return configure(input).embedding(modelID, input.providerOptions)
}
/** responses — documented for Open MAGO Kit API/type reference. */
export const responses = provider.responses
/** chat — documented for Open MAGO Kit API/type reference. */
export const chat = provider.chat
/** image — documented for Open MAGO Kit API/type reference. */
export const image = provider.image
/** speech — documented for Open MAGO Kit API/type reference. */
export const speech = provider.speech
/** transcription — documented for Open MAGO Kit API/type reference. */
export const transcription = provider.transcription
/** decision — documented for Open MAGO Kit API/type reference. */
export const decision = provider.decision
/** embedding — documented for Open MAGO Kit API/type reference. */
export const embedding = provider.embedding
