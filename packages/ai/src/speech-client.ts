/**
 * @file packages/ai/src/speech-client.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { Context } from "effect"
import { MediaClient } from "./media-client.js"
import type { SpeechEvent, SpeechRequest, SpeechResponse } from "./speech.js"

/** Interface — documented for Open MAGO Kit API/type reference. */
export type Interface = MediaClient.Interface<SpeechRequest, SpeechEvent, SpeechResponse>

/** SpeechClientService — documented for Open MAGO Kit API/type reference. */
export class SpeechClientService extends Context.Service<SpeechClientService, Interface>()("@opencode/SpeechClient") {}
/** Service — documented for Open MAGO Kit API/type reference. */
export const Service = SpeechClientService
/** Service — documented for Open MAGO Kit API/type reference. */
export type Service = SpeechClientService

/** SpeechClient — documented for Open MAGO Kit API/type reference. */
export const SpeechClient = {
  Service,
  ...MediaClient.make(Service, {
    modality: "speech",
    responseEvents: (response: SpeechResponse) => [
      ...(response.timestamps === undefined ? [] : [{ type: "timestamps" as const, items: response.timestamps }]),
      {
        type: "finish" as const,
        audio: response.audio,
        usage: response.usage,
        providerMetadata: response.providerMetadata,
      },
    ],
  }),
} as const
