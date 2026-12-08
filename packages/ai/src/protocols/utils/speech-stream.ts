/**
 * @file packages/ai/src/protocols/utils/speech-stream.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { Effect } from "effect"
import { Media } from "../../media.js"
import type { MediaProtocol } from "../../route/media-protocol.js"
import type { AIError, MediaUsage, ProviderMetadata } from "../../schema/index.js"
import {
  SpeechAudioDeltaEvent,
  SpeechFinishEvent,
  SpeechTimestampsEvent,
  type SpeechEvent,
  type SpeechVoice,
} from "../../speech.js"
import { concatBytes } from "../../utils/bytes.js"

/** Audio — documented for Open MAGO Kit API/type reference. */
export interface Audio {
  /** Appended in place: the route creates fresh state for each response through `initial`. */
  readonly chunks: Array<Uint8Array>
}

/** StepResult — documented for Open MAGO Kit API/type reference. */
export type StepResult<State> = readonly [State, ReadonlyArray<SpeechEvent>]

/** Empty chunks (keep-alive records) emit nothing. */
export const delta = <State extends Audio>(state: State, chunk: Uint8Array): StepResult<State> => {
  if (chunk.length === 0) return [state, []]
  state.chunks.push(chunk)
  return [state, [SpeechAudioDeltaEvent.make({ chunk })]]
}

/** step — documented for Open MAGO Kit API/type reference. */
export const step =
  <State extends Audio>(onRecord: (state: State, frame: string) => Effect.Effect<StepResult<State>, AIError>) =>
  (state: State, frame: string | Uint8Array) =>
    typeof frame === "string" ? onRecord(state, frame) : Effect.succeed(delta(state, frame))

/** timestamps — documented for Open MAGO Kit API/type reference. */
export const timestamps = (
  texts: ReadonlyArray<string>,
  starts: ReadonlyArray<number>,
  ends: ReadonlyArray<number>,
): ReadonlyArray<SpeechEvent> =>
  texts.length === 0
    ? []
    : [
        SpeechTimestampsEvent.make({
          items: texts.map((text, index) => ({ text, startSeconds: starts[index] ?? 0, endSeconds: ends[index] ?? 0 })),
        }),
      ]

/** voiceID — documented for Open MAGO Kit API/type reference. */
export const voiceID = (voice: SpeechVoice | undefined) => (typeof voice === "object" ? voice.id : voice)

const CONTAINER_MEDIA_TYPES: Readonly<Record<string, string>> = {
  mp3: "audio/mpeg",
  wav: "audio/wav",
  opus: "audio/ogg",
  aac: "audio/aac",
  flac: "audio/flac",
}

/** container — documented for Open MAGO Kit API/type reference. */
export const container = (format: string, sampleRate?: number) => ({
  mediaType: CONTAINER_MEDIA_TYPES[format],
  info: { format, sampleRate },
})

const PCM_MEDIA_TYPES = {
  pcm_s16le: "audio/pcm",
  pcm_f32le: "audio/pcm",
  pcm_mulaw: "audio/mulaw",
  pcm_alaw: "audio/alaw",
} as const

/** PcmEncoding — documented for Open MAGO Kit API/type reference. */
export type PcmEncoding = keyof typeof PCM_MEDIA_TYPES

/** pcm — documented for Open MAGO Kit API/type reference. */
export const pcm = (encoding: PcmEncoding, sampleRate: number | undefined, mediaType?: string) => ({
  mediaType: mediaType ?? PCM_MEDIA_TYPES[encoding],
  info: { format: "pcm", encoding, sampleRate, channels: 1 },
})

/** sampleRate — documented for Open MAGO Kit API/type reference. */
export const sampleRate = (mediaType: string | undefined) => {
  const rate = /rate=(\d+)/i.exec(mediaType ?? "")?.[1]
  return rate === undefined ? undefined : Number(rate)
}

/** A declared `mediaType` wins over sniffing: headerless PCM can start with bytes that look like an MPEG frame sync. */
export const finish = (
  route: MediaProtocol.Identity,
  state: Audio,
  output: {
    readonly mediaType: string | undefined
    readonly info?: Media.Info
    readonly usage?: MediaUsage
    readonly providerMetadata?: ProviderMetadata
    readonly detail?: string
  },
): Effect.Effect<ReadonlyArray<SpeechEvent>, AIError> => {
  if (state.chunks.length === 0)
    return Effect.fail(
      route.frameError(`The provider returned no audio${output.detail === undefined ? "" : ` (${output.detail})`}`),
    )
  return Effect.succeed([
    SpeechFinishEvent.make({
      audio: Media.bytes(concatBytes(state.chunks), output.mediaType, { info: output.info }),
      usage: output.usage,
      providerMetadata: output.providerMetadata,
    }),
  ])
}

/** headerUsage — documented for Open MAGO Kit API/type reference. */
export const headerUsage = (type: "characters" | "credits", value: string | undefined): MediaUsage | undefined => {
  const amount = Number(value)
  if (!Number.isFinite(amount)) return undefined
  return type === "credits" ? { type, credits: amount } : { type, characters: amount }
}

export * as SpeechStream from "./speech-stream.js"
