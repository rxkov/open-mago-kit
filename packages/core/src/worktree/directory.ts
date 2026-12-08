/**
 * @file packages/core/src/worktree/directory.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

export * as WorktreeDirectory from "./directory.js"

import { Effect, Schema } from "effect"
import { FSUtil } from "@opencode/util/fs-util"
import { AbsolutePath } from "../schema.js"

/** DirectoryUnavailableError — documented for Open MAGO Kit API/type reference. */
export class DirectoryUnavailableError extends Schema.TaggedError<DirectoryUnavailableError>()(
  "Worktree.DirectoryUnavailableError",
  { directory: AbsolutePath },
) {}

/** canonical — documented for Open MAGO Kit API/type reference. */
export const canonical = Effect.fnUntraced(function* (fs: FSUtil.Interface, input: AbsolutePath) {
  const resolved = AbsolutePath.make(yield* fs.resolve(input))
  if (!(yield* fs.isDir(resolved))) return yield* new DirectoryUnavailableError({ directory: input })
  return resolved
})
