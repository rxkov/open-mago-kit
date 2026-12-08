/**
 * @file packages/schema/src/command.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

export * as Command from "./command.js"

import { Schema } from "effect"
import { ephemeral, inventory } from "./event.js"
import { optional } from "./schema.js"

const Updated = ephemeral({ type: "command.updated", schema: {} })

/** Info — documented for Open MAGO Kit API/type reference. */
export interface Info extends Schema.Schema.Type<typeof Info> {}
/** Info — documented for Open MAGO Kit API/type reference. */
export const Info = Schema.Struct({
  name: Schema.String,
  description: Schema.String.pipe(optional),
}).annotate({ identifier: "Command.Info" })

/** Event — documented for Open MAGO Kit API/type reference. */
export const Event = {
  Updated,
  Definitions: inventory(Updated),
}
