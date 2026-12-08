/**
 * @file packages/ai/src/route/transport/index.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import type { Effect, Scope, Stream } from "effect"
import { Endpoint } from "../endpoint.js"
import { Auth } from "../auth.js"
import type { HttpMiddleware, Interface as RequestExecutorInterface } from "../executor.js"
import type { WebSocketChannelExecutor } from "./websocket-channel.js"
import type { AIError, HttpContext, LLMRequest } from "../../schema/index.js"

/** TransportRuntime — documented for Open MAGO Kit API/type reference. */
export interface TransportRuntime {
  readonly http: RequestExecutorInterface
}

/** TransportExecution — documented for Open MAGO Kit API/type reference. */
export interface TransportExecution<Frame> {
  readonly frames: Stream.Stream<Frame, AIError>
  readonly http?: HttpContext
  body?(frame: Frame): string | undefined
  raw?(frame: Frame): unknown
  /** Optional successful-consumption acknowledgement. HTTP leaves this absent. */
  readonly complete?: Effect.Effect<void>
}

/** TransportExecuteOptions — documented for Open MAGO Kit API/type reference. */
export interface TransportExecuteOptions {
  readonly webSocket?: WebSocketChannelExecutor
}

/** Transport — documented for Open MAGO Kit API/type reference. */
export interface Transport<Body, Prepared, Frame> {
  readonly id: string
  readonly prepare: (input: TransportPrepareInput<Body>) => Effect.Effect<Prepared, AIError>
  readonly execute: (
    prepared: Prepared,
    request: LLMRequest,
    runtime: TransportRuntime,
    options?: TransportExecuteOptions,
  ) => Effect.Effect<TransportExecution<Frame>, AIError, Scope.Scope>
}

/** TransportPrepareInput — documented for Open MAGO Kit API/type reference. */
export interface TransportPrepareInput<Body> {
  readonly body: Body
  readonly request: LLMRequest
  readonly endpoint: Endpoint.Definition<Body>
  readonly auth: Auth.Definition
  readonly encodeBody: (body: Body) => string
  readonly headers?: (input: { readonly request: LLMRequest }) => Record<string, string>
  readonly middleware?: HttpMiddleware
  readonly webSocket?: WebSocketChannelExecutor
}

export * as HttpTransport from "./http.js"
/** export — documented for Open MAGO Kit API/type reference. */
export type { HttpHandler, HttpMiddleware } from "../executor.js"
/** export — documented for Open MAGO Kit API/type reference. */
export type {
  ChannelCheckpoint,
  ChannelCreate,
  ChannelObservation,
  WebSocketChannelDriver,
  WebSocketChannelExchange,
  WebSocketChannelExecution,
  WebSocketChannelExecutor,
} from "./websocket-channel.js"
/** export — documented for Open MAGO Kit API/type reference. */
export type { WebSocketConnection, WebSocketConnector, WebSocketRequest } from "./websocket.js"
/** export — documented for Open MAGO Kit API/type reference. */
export { WebSocketTransport } from "./websocket.js"
