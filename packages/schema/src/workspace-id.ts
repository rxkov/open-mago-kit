/**
 * @file packages/schema/src/workspace-id.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { Schema } from "effect"
import { ascending } from "./identifier.js"
import { statics } from "./schema.js"

/** WorkspaceID — documented for Open MAGO Kit API/type reference. */
export const WorkspaceID = Schema.String.check(Schema.isStartingWith("wrk")).pipe(
  Schema.brand("Workspace.ID"),
  Schema.annotate({ identifier: "Workspace.ID" }),
  statics((schema) => {
    const create = () => schema.make("wrk_" + ascending())
    return {
      ascending: (id?: string) => {
        if (!id) return create()
        return schema.make(id)
      },
      create,
    }
  }),
)
/** WorkspaceID — documented for Open MAGO Kit API/type reference. */
export type WorkspaceID = typeof WorkspaceID.Type
