/**
 * @file packages/schema/src/v1/legacy-event.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

export * as LegacyEventV1 from "./legacy-event.js"

import { Schema } from "effect"
import { ephemeral, inventory } from "../event.js"
import { SessionID } from "../session-id.js"
import { SessionV1 } from "./session.js"

/** CommandExecuted — documented for Open MAGO Kit API/type reference. */
export const CommandExecuted = ephemeral({
  type: "command.executed",
  schema: {
    name: Schema.String,
    sessionID: SessionID,
    arguments: Schema.String,
    messageID: SessionV1.MessageID,
  },
})

/** Definitions — documented for Open MAGO Kit API/type reference. */
export const Definitions = inventory(CommandExecuted)
