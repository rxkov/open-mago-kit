/**
 * @file packages/schema/src/permission-saved.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

export * as PermissionSaved from "./permission-saved.js"

import { Schema } from "effect"
import { ascending } from "./identifier.js"
import { ProjectID } from "./project-id.js"
import { DateTimeUtcFromMillis, statics } from "./schema.js"

/** ID — documented for Open MAGO Kit API/type reference. */
export const ID = Schema.String.pipe(
  Schema.brand("PermissionSaved.ID"),
  Schema.annotate({ identifier: "PermissionSaved.ID" }),
  statics((schema) => ({ create: () => schema.make("psv_" + ascending()) })),
)
/** ID — documented for Open MAGO Kit API/type reference. */
export type ID = typeof ID.Type

/** Info — documented for Open MAGO Kit API/type reference. */
export const Info = Schema.Struct({
  id: ID,
  projectID: ProjectID,
  action: Schema.String,
  resource: Schema.String,
  time: Schema.Struct({
    created: DateTimeUtcFromMillis,
    updated: DateTimeUtcFromMillis,
  }),
}).annotate({ identifier: "PermissionSaved.Info" })
/** Info — documented for Open MAGO Kit API/type reference. */
export interface Info extends Schema.Schema.Type<typeof Info> {}
