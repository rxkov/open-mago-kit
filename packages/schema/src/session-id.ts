/**
 * @file packages/schema/src/session-id.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { Schema } from "effect"
import { descending } from "./identifier.js"
import { statics } from "./schema.js"

/** SessionID — documented for Open MAGO Kit API/type reference. */
export const SessionID = Schema.String.check(Schema.isStartingWith("ses")).pipe(
  Schema.brand("SessionID"),
  Schema.annotate({ identifier: "Session.ID" }),
  statics((schema) => ({
    create: () => schema.make("ses_" + descending()),
  })),
)
/** SessionID — documented for Open MAGO Kit API/type reference. */
export type SessionID = typeof SessionID.Type
