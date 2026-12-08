/**
 * @file packages/schema/src/models-dev.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

export * as ModelsDev from "./models-dev.js"

import { ephemeral, inventory } from "./event.js"

const Refreshed = ephemeral({
  type: "models-dev.refreshed",
  schema: {},
})
/** Event — documented for Open MAGO Kit API/type reference. */
export const Event = { Refreshed, Definitions: inventory(Refreshed) }
