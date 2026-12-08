/**
 * @file packages/schema/src/session-fork.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

export * as SessionFork from "./session-fork.js"

import { Schema } from "effect"
import { SessionMessage } from "./session-message.js"

/** Boundary — documented for Open MAGO Kit API/type reference. */
export const Boundary = Schema.Union([
  Schema.Struct({ type: Schema.Literal("before"), messageID: SessionMessage.ID }),
  Schema.Struct({ type: Schema.Literal("through"), messageID: SessionMessage.ID }),
]).annotate({ identifier: "Session.ForkBoundary" })
/** Boundary — documented for Open MAGO Kit API/type reference. */
export type Boundary = typeof Boundary.Type
