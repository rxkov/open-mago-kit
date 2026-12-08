/**
 * @file packages/ai/src/providers/elevenlabs.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { Auth } from "../route/auth.js"
import { AuthOptions, type ProviderAuthOption } from "../route/auth-options.js"
import { MediaRoute } from "../route/media.js"
import { ProviderID, type ModelID, type TransportOptions } from "../schema/index.js"
import { ElevenLabsSpeech } from "../protocols/elevenlabs-speech.js"
import { ElevenLabsTranscription } from "../protocols/elevenlabs-transcription.js"

/** export — documented for Open MAGO Kit API/type reference. */
export type { ElevenLabsOutputFormat, ElevenLabsSpeechOptions } from "../protocols/elevenlabs-speech.js"
/** export — documented for Open MAGO Kit API/type reference. */
export type { ElevenLabsTranscriptionOptions } from "../protocols/elevenlabs-transcription.js"

/** id — documented for Open MAGO Kit API/type reference. */
export const id = ProviderID.make("elevenlabs")

/** Config — documented for Open MAGO Kit API/type reference. */
export type Config = TransportOptions &
  ProviderAuthOption<"optional"> & {
    readonly baseURL?: string
  }

const auth = (options: ProviderAuthOption<"optional">) =>
  AuthOptions.apiKey(options, "ELEVENLABS_API_KEY", Auth.header("xi-api-key"))

/** configure — documented for Open MAGO Kit API/type reference. */
export const configure = (input: Config = {}) => {
  const media = MediaRoute.deployment(input, auth(input))
  const speech = (modelID: string | ModelID) => ElevenLabsSpeech.model({ ...media, id: modelID })
  const transcription = (modelID: string | ModelID) => ElevenLabsTranscription.model({ ...media, id: modelID })
  return {
    id,
    speech,
    transcription,
    configure,
  }
}

/** provider — documented for Open MAGO Kit API/type reference. */
export const provider = configure()
/** speech — documented for Open MAGO Kit API/type reference. */
export const speech = provider.speech
/** transcription — documented for Open MAGO Kit API/type reference. */
export const transcription = provider.transcription
