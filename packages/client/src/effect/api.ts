/**
 * @file packages/client/src/effect/api.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import type { WebsearchApi } from "./api/api.js"

/** export — documented for Open MAGO Kit API/type reference. */
export type { RpcApi, RpcClient } from "./rpc.js"
/** export — documented for Open MAGO Kit API/type reference. */
export type { SelectedEvent } from "../shared-events.js"

/** export — documented for Open MAGO Kit API/type reference. */
export type * from "./api/api.js"

/** WebSearchApi — documented for Open MAGO Kit API/type reference. */
export type WebSearchApi<E = never> = WebsearchApi<E>
