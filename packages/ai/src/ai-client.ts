/**
 * @file packages/ai/src/ai-client.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { Layer } from "effect"
import { DecisionClient } from "./decision-client.js"
import { EmbeddingClient } from "./embedding-client.js"
import { ImageClient } from "./image-client.js"
import { LLMClient } from "./route/client.js"
import { RequestExecutor } from "./route/executor.js"
import { SpeechClient } from "./speech-client.js"
import { TranscriptionClient } from "./transcription-client.js"
import { VideoClient } from "./video-client.js"

/** Every modality client over `executor`, which stays in the output so `asset.bytes()` and `Media.write` resolve. */
export const layerWith = <E, R>(executor: Layer.Layer<RequestExecutor.Service, E, R>) =>
  Layer.mergeAll(
    LLMClient.layer,
    ImageClient.layer,
    VideoClient.layer,
    SpeechClient.layer,
    TranscriptionClient.layer,
    DecisionClient.layer,
    EmbeddingClient.layer,
  ).pipe(Layer.provideMerge(executor))

/** Every modality client plus the executor over `RequestExecutor.fetchLayer`: the one layer most programs need. */
export const layer = layerWith(RequestExecutor.fetchLayer)

/** Services — documented for Open MAGO Kit API/type reference. */
export type Services = Layer.Success<typeof layer>

export * as AIClient from "./ai-client.js"
