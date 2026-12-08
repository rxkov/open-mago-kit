/**
 * @file packages/schema/src/v1/filesystem.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

export * as FileSystemV1 from "./filesystem.js"

import { Schema } from "effect"
import { ephemeral, inventory } from "../event.js"

const Edited = ephemeral({
  type: "file.edited",
  schema: { file: Schema.String },
})

/** Event — documented for Open MAGO Kit API/type reference. */
export const Event = { Edited, Definitions: inventory(Edited) }
