/**
 * @file packages/ai/src/providers/assemblyai.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { Auth } from "../route/auth.js"
import { AuthOptions, type ProviderAuthOption } from "../route/auth-options.js"
import { MediaRoute } from "../route/media.js"
import { ProviderID, type ModelID, type TransportOptions } from "../schema/index.js"
import { AssemblyAITranscription } from "../protocols/assemblyai-transcription.js"

/** export — documented for Open MAGO Kit API/type reference. */
export type { AssemblyAITranscriptionOptions } from "../protocols/assemblyai-transcription.js"

/** id — documented for Open MAGO Kit API/type reference. */
export const id = ProviderID.make("assemblyai")

/** Config — documented for Open MAGO Kit API/type reference. */
export type Config = TransportOptions &
  ProviderAuthOption<"optional"> & {
    /** `https://api.eu.assemblyai.com` for the EU region. */
    readonly baseURL?: string
  }

// The key is the whole `authorization` value, without a scheme.
const auth = (options: ProviderAuthOption<"optional">) =>
  AuthOptions.apiKey(options, "ASSEMBLYAI_API_KEY", Auth.header("authorization"))

/** configure — documented for Open MAGO Kit API/type reference. */
export const configure = (input: Config = {}) => {
  const media = MediaRoute.deployment(input, auth(input))
  const transcription = (modelID: string | ModelID) => AssemblyAITranscription.model({ ...media, id: modelID })
  return {
    id,
    transcription,
    configure,
  }
}

/** provider — documented for Open MAGO Kit API/type reference. */
export const provider = configure()
/** transcription — documented for Open MAGO Kit API/type reference. */
export const transcription = provider.transcription
