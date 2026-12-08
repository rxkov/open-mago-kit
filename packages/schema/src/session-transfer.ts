/**
 * @file packages/schema/src/session-transfer.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

export * as SessionTransfer from "./session-transfer.js"

import { Schema } from "effect"
import { Session } from "./session.js"
import { SessionMessage } from "./session-message.js"

/** Data — documented for Open MAGO Kit API/type reference. */
export interface Data extends Schema.Schema.Type<typeof Data> {}
/** Data — documented for Open MAGO Kit API/type reference. */
export const Data = Schema.Struct({
  info: Session.Info,
  messages: Schema.Array(SessionMessage.Info),
}).annotate({ identifier: "SessionTransfer.Data" })
