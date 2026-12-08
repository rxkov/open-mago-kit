/**
 * @file packages/schema/src/installation-event.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

export * as InstallationEvent from "./installation-event.js"

import { Schema } from "effect"
import { Event } from "./event.js"

/** Updated — documented for Open MAGO Kit API/type reference. */
export const Updated = Event.ephemeral({
  type: "installation.updated",
  schema: {
    version: Schema.String,
  },
})

/** UpdateAvailable — documented for Open MAGO Kit API/type reference. */
export const UpdateAvailable = Event.ephemeral({
  type: "installation.update-available",
  schema: {
    version: Schema.String,
  },
})

/** Definitions — documented for Open MAGO Kit API/type reference. */
export const Definitions = Event.inventory(Updated, UpdateAvailable)
