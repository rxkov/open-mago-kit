/**
 * @file packages/core/src/project/schema.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

export * as ProjectSchema from "./schema.js"

import { Schema } from "effect"
import { Project } from "@opencode/schema/project"
import { AbsolutePath } from "../schema.js"

/** ID — documented for Open MAGO Kit API/type reference. */
export const ID = Project.ID
/** ID — documented for Open MAGO Kit API/type reference. */
export type ID = typeof ID.Type

/** Current — documented for Open MAGO Kit API/type reference. */
export const Current = Project.Current
/** Current — documented for Open MAGO Kit API/type reference. */
export type Current = typeof Current.Type

/** Info — documented for Open MAGO Kit API/type reference. */
export const Info = Project.Info
/** Info — documented for Open MAGO Kit API/type reference. */
export interface Info extends Schema.Schema.Type<typeof Info> {}

/** UpdateInput — documented for Open MAGO Kit API/type reference. */
export const UpdateInput = Project.UpdateInput
/** UpdateInput — documented for Open MAGO Kit API/type reference. */
export type UpdateInput = typeof UpdateInput.Type

/** Event — documented for Open MAGO Kit API/type reference. */
export const Event = Project.Event

/** Vcs — documented for Open MAGO Kit API/type reference. */
export const Vcs = Schema.Struct({
  type: Project.Vcs,
  store: AbsolutePath,
})
/** Vcs — documented for Open MAGO Kit API/type reference. */
export type Vcs = typeof Vcs.Type
