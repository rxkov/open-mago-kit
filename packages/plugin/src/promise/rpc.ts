/**
 * @file packages/plugin/src/promise/rpc.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import type { RpcApi, RpcCallOptions } from "@opencode/client/promise/api"
import type { Rpc } from "@opencode/schema/rpc"
import type { Registration } from "./registration.js"

/** export — documented for Open MAGO Kit API/type reference. */
export type { RpcEventPayload } from "@opencode/client/promise/api"

/** RpcCallContext — documented for Open MAGO Kit API/type reference. */
export interface RpcCallContext<M extends Rpc.Method> {
  readonly signal: AbortSignal
  readonly error: Rpc.ErrorFactory<M>
}

/** RpcHandlers — documented for Open MAGO Kit API/type reference. */
export type RpcHandlers<D extends Rpc.PortableDefinition> = {
  readonly [Name in keyof D["methods"]]: (
    input: Rpc.Output<D["methods"][Name]["input"]>,
    context: RpcCallContext<D["methods"][Name]>,
  ) => Promise<Rpc.HandlerOutput<D["methods"][Name]["output"]> | Rpc.HandlerError<D["methods"][Name]>>
}

/** RpcRegistration — documented for Open MAGO Kit API/type reference. */
export interface RpcRegistration<D extends Rpc.PortableDefinition> extends Registration {
  readonly events: {
    readonly emit: (...args: Rpc.EventInput<D>) => Promise<void>
  }
}

/** RpcDomain — documented for Open MAGO Kit API/type reference. */
export interface RpcDomain
  extends RpcApi<Pick<RpcCallOptions, "signal"> & { readonly location?: never; readonly headers?: never }> {
  readonly register: <const D extends Rpc.PortableDefinition>(
    definition: D,
    handlers: RpcHandlers<NoInfer<D>>,
  ) => Promise<RpcRegistration<D>>
}
