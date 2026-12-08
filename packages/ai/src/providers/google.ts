/**
 * @file packages/ai/src/providers/google.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { Auth } from "../route/auth.js"
import { AuthOptions, type ProviderAuthOption } from "../route/auth-options.js"
import { MediaRoute } from "../route/media.js"
import type { ProviderPackage } from "../provider-package.js"
import { mergeTransport, ProviderID, type ModelID, type ProviderOptions, type RequestOptions } from "../schema/index.js"
import { Gemini } from "../protocols/gemini.js"
import {
  GoogleEmbedContent,
  type OptionsInput as GoogleEmbeddingOptionsInput,
} from "../protocols/google-embed-content.js"
import { GoogleDecisions } from "../protocols/google-decisions.js"
import { GoogleInteractions } from "../protocols/google-interactions.js"
import { GoogleInteractionsVideo } from "../protocols/google-interactions-video.js"
import { GoogleImages } from "../protocols/google-images.js"
import { GoogleSpeech } from "../protocols/google-speech.js"
import { GoogleTranscription } from "../protocols/google-transcription.js"
import { toConfig } from "./settings.js"

/** export — documented for Open MAGO Kit API/type reference. */
export type { OptionsInput as GoogleEmbeddingOptions } from "../protocols/google-embed-content.js"
/** export — documented for Open MAGO Kit API/type reference. */
export type { GoogleImageOptions } from "../protocols/google-images.js"
/** export — documented for Open MAGO Kit API/type reference. */
export type { GoogleVideoOptions } from "../protocols/google-interactions-video.js"
/** export — documented for Open MAGO Kit API/type reference. */
export type { GoogleSpeechOptions } from "../protocols/google-speech.js"
/** export — documented for Open MAGO Kit API/type reference. */
export type { GoogleTranscriptionOptions } from "../protocols/google-transcription.js"
/** GeminiOptionsInput — documented for Open MAGO Kit API/type reference. */
export type GeminiOptionsInput = Gemini.OptionsInput
/** GeminiProviderOptionsInput — documented for Open MAGO Kit API/type reference. */
export type GeminiProviderOptionsInput = Gemini.ProviderOptionsInput
/** GoogleInteractionsOptionsInput — documented for Open MAGO Kit API/type reference. */
export type GoogleInteractionsOptionsInput = GoogleInteractions.OptionsInput
/** GoogleDecisionsOptionsInput — documented for Open MAGO Kit API/type reference. */
export type GoogleDecisionsOptionsInput = GoogleDecisions.OptionsInput

/** id — documented for Open MAGO Kit API/type reference. */
export const id = ProviderID.make("google")

/** routes — documented for Open MAGO Kit API/type reference. */
export const routes = [Gemini.route, GoogleInteractions.route]

/** Config — documented for Open MAGO Kit API/type reference. */
export type Config = RequestOptions &
  ProviderAuthOption<"optional"> & {
    readonly baseURL?: string
    readonly providerOptions?: Gemini.ProviderOptionsInput & GoogleInteractions.ProviderOptionsInput
  }

/** Settings — documented for Open MAGO Kit API/type reference. */
export type Settings = ProviderPackage.Settings &
  Gemini.ProviderOptionsInput & {
    readonly apiKey?: string | false
    readonly baseURL?: string
  }

const auth = (options: ProviderAuthOption<"optional">) =>
  AuthOptions.apiKey(options, "GOOGLE_GENERATIVE_AI_API_KEY", Auth.header("x-goog-api-key"))

const configuredRoute = (input: Config) => {
  const { apiKey: _, auth: _auth, baseURL, ...rest } = input
  return Gemini.route.with({ ...rest, endpoint: { baseURL }, auth: auth(input) })
}

const interactionsRoute = (input: Config) => {
  const { apiKey: _, auth: _auth, baseURL, ...rest } = input
  return GoogleInteractions.route.with({ ...rest, endpoint: { baseURL }, auth: auth(input) })
}

/** configure — documented for Open MAGO Kit API/type reference. */
export const configure = (input: Config = {}) => {
  const route = configuredRoute(input)
  const media = MediaRoute.deployment(input, auth(input))
  const gemini = (modelID: string | ModelID) => route.model<Gemini.ProviderOptionsInput>({ id: modelID })
  const embeddingRoute = GoogleEmbedContent.route.with({
    provider: id,
    endpoint: { baseURL: input.baseURL },
    auth: auth(input),
    ...mergeTransport(input),
  })
  return {
    id,
    model: gemini,
    gemini,
    interactions: (modelID: string | ModelID) =>
      interactionsRoute(input).model<GoogleInteractions.ProviderOptionsInput>({ id: modelID }),
    image: (modelID: string | ModelID, providerOptions?: ProviderOptions) =>
      GoogleImages.model({ ...media, id: modelID, providerOptions }),
    video: (modelID: string | ModelID, providerOptions?: ProviderOptions) =>
      GoogleInteractionsVideo.model({ ...media, id: modelID, providerOptions }),
    speech: (modelID: string | ModelID) => GoogleSpeech.model({ ...media, id: modelID }),
    transcription: (modelID: string | ModelID) => GoogleTranscription.model({ ...media, id: modelID }),
    embedding: (modelID: string | ModelID, providerOptions?: ProviderOptions) =>
      embeddingRoute.model<GoogleEmbeddingOptionsInput>({ id: modelID, providerOptions }),
    decision: (modelID: string | ModelID, providerOptions?: ProviderOptions) =>
      GoogleDecisions.route
        .with({
          endpoint: { baseURL: media.baseURL },
          auth: media.auth,
          ...media.transport,
        })
        .model<GoogleDecisions.OptionsInput>({ id: modelID, providerOptions }),
    configure,
  }
}

/** provider — documented for Open MAGO Kit API/type reference. */
export const provider = configure()
/** model — documented for Open MAGO Kit API/type reference. */
export const model: ProviderPackage.Model<Settings, Gemini.ProviderOptionsInput> = (modelID, settings) =>
  configure(toConfig(settings)).model(modelID)
/** imageModel — documented for Open MAGO Kit API/type reference. */
export const imageModel = (modelID: string, settings?: Settings) => {
  const input = toConfig(settings)
  return configure(input).image(modelID, input.providerOptions)
}
/** videoModel — documented for Open MAGO Kit API/type reference. */
export const videoModel = (modelID: string, settings?: Settings) => {
  const input = toConfig(settings)
  return configure(input).video(modelID, input.providerOptions)
}
/** embeddingModel — documented for Open MAGO Kit API/type reference. */
export const embeddingModel = (modelID: string, settings?: Settings) => {
  const input = toConfig(settings)
  return configure(input).embedding(modelID, input.providerOptions)
}
/** decisionModel — documented for Open MAGO Kit API/type reference. */
export const decisionModel = (modelID: string, settings?: Settings) => {
  const input = toConfig(settings)
  return configure(input).decision(modelID, input.providerOptions)
}

/** image — documented for Open MAGO Kit API/type reference. */
export const image = provider.image
/** video — documented for Open MAGO Kit API/type reference. */
export const video = provider.video
/** embedding — documented for Open MAGO Kit API/type reference. */
export const embedding = provider.embedding
/** gemini — documented for Open MAGO Kit API/type reference. */
export const gemini = provider.gemini
/** interactions — documented for Open MAGO Kit API/type reference. */
export const interactions = provider.interactions
/** speech — documented for Open MAGO Kit API/type reference. */
export const speech = provider.speech
/** transcription — documented for Open MAGO Kit API/type reference. */
export const transcription = provider.transcription
/** decision — documented for Open MAGO Kit API/type reference. */
export const decision = provider.decision
