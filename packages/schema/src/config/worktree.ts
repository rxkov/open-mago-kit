/**
 * @file packages/schema/src/config/worktree.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

export * as ConfigWorktree from "./worktree.js"

import { Schema } from "effect"

/** Info — documented for Open MAGO Kit API/type reference. */
export const Info = Schema.Struct({
  directory: Schema.Trim.pipe(Schema.check(Schema.isNonEmpty())).annotate({
    description: "Parent directory for new worktrees, relative to the project's primary checkout when not absolute",
  }),
}).annotate({ identifier: "Config.Worktree" })
/** Info — documented for Open MAGO Kit API/type reference. */
export interface Info extends Schema.Schema.Type<typeof Info> {}
