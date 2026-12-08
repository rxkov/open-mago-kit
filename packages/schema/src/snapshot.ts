/**
 * @file packages/schema/src/snapshot.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

export * as Snapshot from "./snapshot.js"

import { Schema } from "effect"

/** ID — documented for Open MAGO Kit API/type reference. */
export const ID = Schema.String.pipe(Schema.brand("Snapshot.ID"), Schema.annotate({ identifier: "Snapshot.ID" }))
/** ID — documented for Open MAGO Kit API/type reference. */
export type ID = typeof ID.Type
