/**
 * @file packages/schema/src/project.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

export * as Project from "./project.js"

import { Schema } from "effect"
import { ephemeral, inventory } from "./event.js"
import { AbsolutePath, NonNegativeInt, optional } from "./schema.js"
import { ProjectID } from "./project-id.js"

/** ID — documented for Open MAGO Kit API/type reference. */
export const ID = ProjectID
/** ID — documented for Open MAGO Kit API/type reference. */
export type ID = typeof ID.Type

/** Vcs — documented for Open MAGO Kit API/type reference. */
export const Vcs = Schema.String.check(Schema.isPattern(/^[a-z][a-z0-9._-]*$/u)).annotate({
  identifier: "Project.Vcs",
})
/** Current — documented for Open MAGO Kit API/type reference. */
export const Current = Schema.Struct({
  id: ID,
  directory: AbsolutePath,
  canonical: AbsolutePath,
}).annotate({ identifier: "Project.Current" })
/** Current — documented for Open MAGO Kit API/type reference. */
export interface Current extends Schema.Schema.Type<typeof Current> {}
/** Icon — documented for Open MAGO Kit API/type reference. */
export const Icon = Schema.Struct({
  url: optional(Schema.String),
  override: optional(Schema.String),
  color: optional(Schema.String),
}).annotate({ identifier: "Project.Icon" })
/** Icon — documented for Open MAGO Kit API/type reference. */
export interface Icon extends Schema.Schema.Type<typeof Icon> {}
/** Commands — documented for Open MAGO Kit API/type reference. */
export const Commands = Schema.Struct({
  start: optional(
    Schema.String.annotate({ description: "Startup script to run when creating a new workspace (worktree)" }),
  ),
}).annotate({ identifier: "Project.Commands" })
/** Commands — documented for Open MAGO Kit API/type reference. */
export interface Commands extends Schema.Schema.Type<typeof Commands> {}
/** Time — documented for Open MAGO Kit API/type reference. */
export const Time = Schema.Struct({
  created: NonNegativeInt,
  updated: NonNegativeInt,
  active: NonNegativeInt,
  archived: optional(NonNegativeInt),
}).annotate({ identifier: "Project.Time" })
/** Time — documented for Open MAGO Kit API/type reference. */
export interface Time extends Schema.Schema.Type<typeof Time> {}

/** Info — documented for Open MAGO Kit API/type reference. */
export const Info = Schema.Struct({
  id: ID,
  canonical: AbsolutePath,
  vcs: optional(Vcs),
  name: optional(Schema.String),
  icon: optional(Icon),
  commands: optional(Commands),
  time: Time,
  sandboxes: Schema.Array(Schema.String),
}).annotate({ identifier: "Project" })
/** Info — documented for Open MAGO Kit API/type reference. */
export interface Info extends Schema.Schema.Type<typeof Info> {}

/** UpdateInput — documented for Open MAGO Kit API/type reference. */
export const UpdateInput = Schema.Struct({
  projectID: ID,
  canonical: optional(AbsolutePath),
  name: optional(Schema.String),
  icon: optional(Icon),
  commands: optional(Commands),
}).annotate({ identifier: "Project.UpdateInput" })
/** UpdateInput — documented for Open MAGO Kit API/type reference. */
export interface UpdateInput extends Schema.Schema.Type<typeof UpdateInput> {}

const Updated = ephemeral({ type: "project.updated", schema: Info.fields })
/** Event — documented for Open MAGO Kit API/type reference. */
export const Event = { Updated, Definitions: inventory(Updated) }
