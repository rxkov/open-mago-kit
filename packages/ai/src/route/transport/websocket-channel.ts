/**
 * @file packages/ai/src/route/transport/websocket-channel.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import type { Effect, Scope, Stream } from "effect"
import type { Headers } from "effect/http"
import type { AIError, HttpContext } from "../../schema/index.js"

/** WebSocketChannelExecutor — documented for Open MAGO Kit API/type reference. */
export interface WebSocketChannelExecutor {
  readonly execute: (
    exchange: WebSocketChannelExchange,
  ) => Effect.Effect<WebSocketChannelExecution, AIError, Scope.Scope>
}

/** WebSocketChannelExecution — documented for Open MAGO Kit API/type reference. */
export interface WebSocketChannelExecution {
  readonly frames: Stream.Stream<string, AIError>
  readonly http?: HttpContext
  /** Commits staged state after the decoded Route stream ends successfully. */
  readonly complete: Effect.Effect<void>
}

/** WebSocketChannelExchange — documented for Open MAGO Kit API/type reference. */
export interface WebSocketChannelExchange {
  readonly id: string
  readonly connect: {
    readonly url: string
    readonly headers: Headers.Headers
    /** Provider-safe connection age after which the channel executor should reconnect before sending. */
    readonly rotateAfterMs?: number
  }
  readonly fallback: () => Stream.Stream<string, AIError>
  readonly driver: WebSocketChannelDriver
}

/** WebSocketChannelDriver — documented for Open MAGO Kit API/type reference. */
export interface WebSocketChannelDriver {
  readonly create: (checkpoint: ChannelCheckpoint | undefined) => Effect.Effect<ChannelCreate, AIError>
  readonly observe: (create: ChannelCreate, frame: string) => Effect.Effect<ChannelObservation, AIError>
}

/** ChannelCreate — documented for Open MAGO Kit API/type reference. */
export interface ChannelCreate {
  readonly message: string
  readonly mode: "full" | "incremental"
}

/** ChannelObservation — documented for Open MAGO Kit API/type reference. */
export type ChannelObservation =
  | { readonly type: "frame"; readonly frame: string }
  | { readonly type: "completed"; readonly frame: string; readonly checkpoint?: ChannelCheckpoint }
  | { readonly type: "incomplete"; readonly frame: string }
  | { readonly type: "provider-failure"; readonly error: AIError }
  | { readonly type: "rejected"; readonly error: AIError; readonly recovery: "retry-full" }
  | { readonly type: "rejected"; readonly error: AIError; readonly recovery: "rotate-and-retry-full" }

/** ChannelCheckpoint — documented for Open MAGO Kit API/type reference. */
export interface ChannelCheckpoint {
  readonly protocol: string
  readonly value: unknown
}
