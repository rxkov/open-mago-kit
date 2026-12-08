/**
 * @file packages/ai/src/experimental.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

export { SpeechClient } from "./speech-client.js"
/** export — documented for Open MAGO Kit API/type reference. */
export { SpeechEvent, SpeechModel, SpeechModelSchema, SpeechResponse, SpeechTimestamp, SpeechVoice } from "./speech.js"
/** export — documented for Open MAGO Kit API/type reference. */
export type {
  SpeechFormat,
  SpeechModelOptions,
  SpeechOptions,
  SpeechRequest,
  SpeechRequestInput,
  SpeechRoute,
} from "./speech.js"
/** export — documented for Open MAGO Kit API/type reference. */
export { Speech } from "./speech.js"
/** export — documented for Open MAGO Kit API/type reference. */
export { TranscriptionClient } from "./transcription-client.js"
/** export — documented for Open MAGO Kit API/type reference. */
export {
  TranscriptionEvent,
  TranscriptionModel,
  TranscriptionModelSchema,
  TranscriptionResponse,
  TranscriptionSegment,
  TranscriptionTimestamps,
  TranscriptionWord,
} from "./transcription.js"
/** export — documented for Open MAGO Kit API/type reference. */
export type {
  TranscriptionModelOptions,
  TranscriptionOptions,
  TranscriptionRequest,
  TranscriptionRequestInput,
  TranscriptionRoute,
} from "./transcription.js"
/** export — documented for Open MAGO Kit API/type reference. */
export { Transcription } from "./transcription.js"
/** export — documented for Open MAGO Kit API/type reference. */
export { Extraction, ExtractionModel, ExtractionResponse } from "./experimental/extraction.js"
/** export — documented for Open MAGO Kit API/type reference. */
export type {
  ExtractionAnswerFor,
  ExtractionAnswersFor,
  ExtractionField,
  ExtractionFields,
  ExtractionModelOptions,
  ExtractionOptions,
  ExtractionRequest,
  ExtractionRequestInput,
  ExtractionResponseFor,
  ExtractionRoute,
} from "./experimental/extraction.js"
/** export — documented for Open MAGO Kit API/type reference. */
export { Realtime } from "./experimental/realtime.js"
/** export — documented for Open MAGO Kit API/type reference. */
export type {
  RealtimeConnectInput,
  RealtimeEngine,
  RealtimeSession,
  RealtimeTransport,
  RealtimeTransportInput,
  RealtimeTransportType,
} from "./experimental/realtime.js"
