/**
 * @file packages/client/src/promise/client.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

export * as OpenCode from "./client.js"

import { SharedEvents } from "../shared-events.js"
import { OpenCode } from "./generated/index.js"
import type { ClientOptions } from "./generated/client.js"
import { makeRpc } from "./rpc.js"

/** export — documented for Open MAGO Kit API/type reference. */
export type { ClientOptions, RequestOptions } from "./generated/client.js"

/** make — documented for Open MAGO Kit API/type reference. */
export function make(options: ClientOptions) {
  const raw = OpenCode.make(options)
  const events = SharedEvents.make((signal, onActivity) => raw.event.subscribe(undefined, { signal, onActivity }))
  return {
    ...raw,
    rpc: Object.assign(makeRpc(raw, events), raw.rpc),
    event: events,
  }
}
