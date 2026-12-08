/**
 * @file packages/schema/src/lsp-event.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

export * as LspEvent from "./lsp-event.js"

import { Event } from "./event.js"

/** Updated — documented for Open MAGO Kit API/type reference. */
export const Updated = Event.ephemeral({ type: "lsp.updated", schema: {} })

/** Definitions — documented for Open MAGO Kit API/type reference. */
export const Definitions = Event.inventory(Updated)
