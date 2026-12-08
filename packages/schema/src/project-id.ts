/**
 * @file packages/schema/src/project-id.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { Schema } from "effect"
import { statics } from "./schema.js"

/** ProjectID — documented for Open MAGO Kit API/type reference. */
export const ProjectID = Schema.String.pipe(
  Schema.brand("Project.ID"),
  Schema.annotate({ identifier: "Project.ID" }),
  statics((schema) => ({ global: schema.make("global") })),
)
/** ProjectID — documented for Open MAGO Kit API/type reference. */
export type ProjectID = typeof ProjectID.Type
