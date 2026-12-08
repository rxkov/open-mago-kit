/**
 * @file packages/plugin/src/effect/rpc.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import type { RpcApi } from "@opencode/client/effect/api"
/** export — documented for Open MAGO Kit API/type reference. */
export type { RpcClient } from "@opencode/client/effect/api"
import type { Rpc } from "@opencode/schema/rpc"
import type { Effect, Scope } from "effect"
import type { Registration } from "./registration.js"

/** RpcCallContext — documented for Open MAGO Kit API/type reference. */
export interface RpcCallContext<M extends Rpc.Method> {
  readonly error: Rpc.ErrorFactory<M>
}

/** RpcHandlers — documented for Open MAGO Kit API/type reference. */
export type RpcHandlers<D extends Rpc.Definition> = {
  readonly [Name in keyof D["methods"]]: (
    input: Rpc.Output<D["methods"][Name]["input"]>,
    context: RpcCallContext<D["methods"][Name]>,
  ) => Effect.Effect<Rpc.HandlerOutput<D["methods"][Name]["output"]>, Rpc.HandlerError<D["methods"][Name]>>
}

/** RpcRegistration — documented for Open MAGO Kit API/type reference. */
export interface RpcRegistration<D extends Rpc.Definition> extends Registration {
  readonly events: {
    readonly emit: (...args: Rpc.EventInput<D>) => Effect.Effect<void, unknown>
  }
}

/** RpcDomain — documented for Open MAGO Kit API/type reference. */
export interface RpcDomain extends RpcApi<Rpc.SystemError, never, unknown> {
  readonly register: <const D extends Rpc.Definition>(
    definition: D,
    handlers: RpcHandlers<NoInfer<D>>,
  ) => Effect.Effect<RpcRegistration<D>, unknown, Scope.Scope>
}
