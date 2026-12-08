/**
 * @file packages/ai/src/route/index.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

export { Route, LLMClient } from "./client.js"
/** export — documented for Open MAGO Kit API/type reference. */
export type {
  RouteLanguageModelInput,
  RouteRoutedLanguageModelInput,
  AnyRoute,
  LLMClientService,
  StreamOptions,
  CompactMethod,
  CompactionOperations,
  CompactionRequest,
  CheckpointRequest,
  EndpointCompactOptions,
  TriggerCompactOptions,
} from "./client.js"
export * from "./executor.js"
/** export — documented for Open MAGO Kit API/type reference. */
export { Auth } from "./auth.js"
/** export — documented for Open MAGO Kit API/type reference. */
export { AuthOptions } from "./auth-options.js"
/** export — documented for Open MAGO Kit API/type reference. */
export { Endpoint } from "./endpoint.js"
/** export — documented for Open MAGO Kit API/type reference. */
export { MediaRoute } from "./media.js"
/** export — documented for Open MAGO Kit API/type reference. */
export { MediaProtocol } from "./media-protocol.js"
/** export — documented for Open MAGO Kit API/type reference. */
export { Framing } from "./framing.js"
/** export — documented for Open MAGO Kit API/type reference. */
export { Protocol } from "./protocol.js"
/** export — documented for Open MAGO Kit API/type reference. */
export { HttpTransport, WebSocketTransport } from "./transport/index.js"
export * as Transport from "./transport/index.js"
/** export — documented for Open MAGO Kit API/type reference. */
export { ProviderShared } from "../protocols/shared.js"
/** export — documented for Open MAGO Kit API/type reference. */
export { classifyProviderFailure } from "../provider-error.js"
/** export — documented for Open MAGO Kit API/type reference. */
export { mergeTransport } from "../schema/index.js"
/** export — documented for Open MAGO Kit API/type reference. */
export type { AuthInput, Credential, CredentialError } from "./auth.js"
/** export — documented for Open MAGO Kit API/type reference. */
export type { ApiKeyMode, AuthOverride, ProviderAuthOption } from "./auth-options.js"
/** export — documented for Open MAGO Kit API/type reference. */
export type { EndpointInput } from "./endpoint.js"
/** export — documented for Open MAGO Kit API/type reference. */
export type {
  ChannelCheckpoint,
  ChannelCreate,
  ChannelObservation,
  HttpHandler,
  HttpMiddleware,
  TransportExecuteOptions,
  TransportExecution,
  TransportRuntime,
  WebSocketConnection,
  WebSocketChannelDriver,
  WebSocketChannelExchange,
  WebSocketChannelExecution,
  WebSocketChannelExecutor,
  WebSocketConnector,
  WebSocketRequest,
} from "./transport/index.js"
