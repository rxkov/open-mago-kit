/**
 * @file packages/ai/src/providers/cartesia.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { AuthOptions, type ProviderAuthOption } from "../route/auth-options.js"
import { MediaRoute } from "../route/media.js"
import { ProviderID, type ModelID, type TransportOptions } from "../schema/index.js"
import { CartesiaSpeech } from "../protocols/cartesia-speech.js"

/** export — documented for Open MAGO Kit API/type reference. */
export type { CartesiaEncoding, CartesiaSpeechOptions } from "../protocols/cartesia-speech.js"

/** id — documented for Open MAGO Kit API/type reference. */
export const id = ProviderID.make("cartesia")

/** Config — documented for Open MAGO Kit API/type reference. */
export type Config = TransportOptions &
  ProviderAuthOption<"optional"> & {
    readonly baseURL?: string
  }

const auth = (options: ProviderAuthOption<"optional">) => AuthOptions.bearer(options, "CARTESIA_API_KEY")

/** configure — documented for Open MAGO Kit API/type reference. */
export const configure = (input: Config = {}) => {
  const media = MediaRoute.deployment(input, auth(input))
  const speech = (modelID: string | ModelID) => CartesiaSpeech.model({ ...media, id: modelID })
  return {
    id,
    speech,
    configure,
  }
}

/** provider — documented for Open MAGO Kit API/type reference. */
export const provider = configure()
/** speech — documented for Open MAGO Kit API/type reference. */
export const speech = provider.speech
