/**
 * @file packages/ai/src/providers/deepgram.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { Auth } from "../route/auth.js"
import { AuthOptions, type ProviderAuthOption } from "../route/auth-options.js"
import { MediaRoute } from "../route/media.js"
import { ProviderID, type ModelID, type TransportOptions } from "../schema/index.js"
import { DeepgramSpeech } from "../protocols/deepgram-speech.js"
import { DeepgramTranscription } from "../protocols/deepgram-transcription.js"

/** export — documented for Open MAGO Kit API/type reference. */
export type { DeepgramEncoding, DeepgramSpeechOptions } from "../protocols/deepgram-speech.js"
/** export — documented for Open MAGO Kit API/type reference. */
export type { DeepgramTranscriptionOptions } from "../protocols/deepgram-transcription.js"

/** id — documented for Open MAGO Kit API/type reference. */
export const id = ProviderID.make("deepgram")

/** Config — documented for Open MAGO Kit API/type reference. */
export type Config = TransportOptions &
  ProviderAuthOption<"optional"> & {
    readonly baseURL?: string
  }

const auth = (options: ProviderAuthOption<"optional">) =>
  AuthOptions.apiKey(options, "DEEPGRAM_API_KEY", Auth.scheme("Token"))

/** configure — documented for Open MAGO Kit API/type reference. */
export const configure = (input: Config = {}) => {
  const media = MediaRoute.deployment(input, auth(input))
  return {
    id,
    speech: (modelID: string | ModelID) => DeepgramSpeech.model({ ...media, id: modelID }),
    transcription: (modelID: string | ModelID) => DeepgramTranscription.model({ ...media, id: modelID }),
    configure,
  }
}

/** provider — documented for Open MAGO Kit API/type reference. */
export const provider = configure()
/** speech — documented for Open MAGO Kit API/type reference. */
export const speech = provider.speech
/** transcription — documented for Open MAGO Kit API/type reference. */
export const transcription = provider.transcription
