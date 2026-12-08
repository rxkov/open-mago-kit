/**
 * @file packages/ai/src/transcription-client.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { Context } from "effect"
import { MediaClient } from "./media-client.js"
import type { TranscriptionEvent, TranscriptionRequest, TranscriptionResponse } from "./transcription.js"

/** Interface — documented for Open MAGO Kit API/type reference. */
export type Interface = MediaClient.Interface<TranscriptionRequest, TranscriptionEvent, TranscriptionResponse>

/** TranscriptionClientService — documented for Open MAGO Kit API/type reference. */
export class TranscriptionClientService extends Context.Service<TranscriptionClientService, Interface>()(
  "@opencode/TranscriptionClient",
) {}
/** Service — documented for Open MAGO Kit API/type reference. */
export const Service = TranscriptionClientService
/** Service — documented for Open MAGO Kit API/type reference. */
export type Service = TranscriptionClientService

/** TranscriptionClient — documented for Open MAGO Kit API/type reference. */
export const TranscriptionClient = {
  Service,
  ...MediaClient.make(Service, {
    modality: "transcription",
    responseEvents: (response: TranscriptionResponse) => [{ type: "finish" as const, ...response }],
  }),
} as const
