/**
 * @file packages/schema/src/server-event.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

export * as ServerEvent from "./server-event.js"

import { Event } from "./event.js"

/** Connected — documented for Open MAGO Kit API/type reference. */
export const Connected = Event.ephemeral({ type: "server.connected", schema: {} })
/** Disposed — documented for Open MAGO Kit API/type reference. */
export const Disposed = Event.ephemeral({ type: "global.disposed", schema: {} })

/** Definitions — documented for Open MAGO Kit API/type reference. */
export const Definitions = Event.inventory(Connected, Disposed)
