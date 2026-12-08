/**
 * @file packages/schema/src/location-event.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

export * as LocationEvent from "./location-event.js"

import { ephemeral, inventory } from "./event.js"

/** The location's cached services were shut down; clients must revalidate its reads. */
export const Shutdown = ephemeral({ type: "location.shutdown", schema: {} })

/** Definitions — documented for Open MAGO Kit API/type reference. */
export const Definitions = inventory(Shutdown)
