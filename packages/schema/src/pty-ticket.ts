/**
 * @file packages/schema/src/pty-ticket.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

export * as PtyTicket from "./pty-ticket.js"

import { Schema } from "effect"
import { PositiveInt } from "./schema.js"

/** ConnectToken — documented for Open MAGO Kit API/type reference. */
export const ConnectToken = Schema.Struct({
  ticket: Schema.String,
  expires_in: PositiveInt,
}).annotate({ identifier: "PtyTicket.ConnectToken" })
/** ConnectToken — documented for Open MAGO Kit API/type reference. */
export interface ConnectToken extends Schema.Schema.Type<typeof ConnectToken> {}
