/**
 * @file packages/ai/src/effect.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { Decision } from "./decision.js"
import { Embedding } from "./embedding.js"
import { Image } from "./image.js"
import { LLM } from "./llm.js"
import { Speech } from "./speech.js"
import { Transcription } from "./transcription.js"
import { Video } from "./video.js"

/** The Effect API: the same shape as `ai` from `@opencode/ai`, returning `Effect` and `Stream`. */
export const ai = {
  request: LLM.request,
  generate: LLM.generate,
  stream: LLM.stream,
  loop: LLM.loop,
  collect: LLM.collect,
  compact: LLM.compact,
  canCompact: LLM.canCompact,
  image: Image,
  decision: Decision,
  embedding: Embedding,
  video: Video,
  /** Experimental: may change without compatibility guarantees. */
  experimental: {
    speech: Speech,
    transcription: Transcription,
  },
} as const

/** export — documented for Open MAGO Kit API/type reference. */
export { AIClient } from "./ai-client.js"
/** export — documented for Open MAGO Kit API/type reference. */
export { LLMClient } from "./route/client.js"
/** export — documented for Open MAGO Kit API/type reference. */
export { ImageClient } from "./image-client.js"
/** export — documented for Open MAGO Kit API/type reference. */
export { VideoClient } from "./video-client.js"
/** export — documented for Open MAGO Kit API/type reference. */
export { Auth } from "./route/auth.js"
/** export — documented for Open MAGO Kit API/type reference. */
export { ProviderPackage } from "./provider-package.js"
/** export — documented for Open MAGO Kit API/type reference. */
export type { LLMClientService } from "./route/client.js"
/** export — documented for Open MAGO Kit API/type reference. */
export { DecisionClient } from "./decision-client.js"
/** export — documented for Open MAGO Kit API/type reference. */
export { DecisionRoute } from "./route/decision.js"
/** export — documented for Open MAGO Kit API/type reference. */
export { EmbeddingClient } from "./embedding-client.js"
/** export — documented for Open MAGO Kit API/type reference. */
export { EmbeddingRoute } from "./route/embedding.js"
/** export — documented for Open MAGO Kit API/type reference. */
export { Generation } from "./generation.js"
/** export — documented for Open MAGO Kit API/type reference. */
export { ToolFailure, emptyInputJsonSchema, toDefinitions, tool } from "./tool.js"
/** export — documented for Open MAGO Kit API/type reference. */
export { ToolRuntime } from "./tool-runtime.js"
/** export — documented for Open MAGO Kit API/type reference. */
export type { ToolSettlement } from "./tool-runtime.js"
export * from "./public.js"
