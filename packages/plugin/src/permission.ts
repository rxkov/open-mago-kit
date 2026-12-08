/**
 * @file packages/plugin/src/permission.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { Agent } from "@opencode/schema/agent"
import { Permission } from "@opencode/schema/permission"
import { Schema } from "effect"

/** AssertInput — documented for Open MAGO Kit API/type reference. */
export const AssertInput = Schema.Struct({
  sessionID: Permission.Request.fields.sessionID,
  agent: Agent.ID.pipe(Schema.optional),
  action: Permission.Request.fields.action,
  resources: Permission.Request.fields.resources,
  save: Permission.Request.fields.save,
  metadata: Permission.Request.fields.metadata,
  source: Permission.Request.fields.source,
})
/** AssertInput — documented for Open MAGO Kit API/type reference. */
export interface AssertInput extends Schema.Schema.Type<typeof AssertInput> {}
