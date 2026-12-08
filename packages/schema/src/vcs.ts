/**
 * @file packages/schema/src/vcs.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

export * as Vcs from "./vcs.js"

import { Schema } from "effect"
import { NonNegativeInt, optional } from "./schema.js"

/** Branch — documented for Open MAGO Kit API/type reference. */
export const Branch = Schema.Struct({
  current: optional(Schema.String),
  default: optional(Schema.String),
}).annotate({ identifier: "Vcs.Branch" })
/** Branch — documented for Open MAGO Kit API/type reference. */
export interface Branch extends Schema.Schema.Type<typeof Branch> {}

/** Info — documented for Open MAGO Kit API/type reference. */
export const Info = Schema.Struct({
  provider: optional(Schema.String),
  branch: Branch,
}).annotate({ identifier: "Vcs.Info" })
/** Info — documented for Open MAGO Kit API/type reference. */
export interface Info extends Schema.Schema.Type<typeof Info> {}

/** BranchList — documented for Open MAGO Kit API/type reference. */
export const BranchList = Schema.Array(Schema.String).annotate({ identifier: "Vcs.BranchList" })
/** BranchList — documented for Open MAGO Kit API/type reference. */
export type BranchList = typeof BranchList.Type

/** Base — documented for Open MAGO Kit API/type reference. */
export const Base = Schema.Struct({
  name: Schema.String,
  ref: Schema.String,
  source: Schema.Literals(["reflog", "default"]),
}).annotate({ identifier: "Vcs.Base" })
/** Base — documented for Open MAGO Kit API/type reference. */
export interface Base extends Schema.Schema.Type<typeof Base> {}

/** Mode — documented for Open MAGO Kit API/type reference. */
export const Mode = Schema.Literals(["working", "branch", "committed"]).annotate({ identifier: "Vcs.Mode" })
/** Mode — documented for Open MAGO Kit API/type reference. */
export type Mode = typeof Mode.Type

/** How a diff lists untracked files: one by one, or each untracked folder as one `dir/` entry. */
export const Untracked = Schema.Literals(["files", "folders"]).annotate({ identifier: "Vcs.Untracked" })
/** Untracked — documented for Open MAGO Kit API/type reference. */
export type Untracked = typeof Untracked.Type

/** FileStatus — documented for Open MAGO Kit API/type reference. */
export const FileStatus = Schema.Struct({
  file: Schema.String,
  additions: NonNegativeInt,
  deletions: NonNegativeInt,
  status: Schema.Literals(["added", "deleted", "modified"]),
}).annotate({ identifier: "Vcs.FileStatus" })
/** FileStatus — documented for Open MAGO Kit API/type reference. */
export interface FileStatus extends Schema.Schema.Type<typeof FileStatus> {}
