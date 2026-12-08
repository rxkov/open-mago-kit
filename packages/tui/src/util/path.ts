/**
 * @file packages/tui/src/util/path.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { realpathSync } from "node:fs"
import { win32 } from "node:path"

/** normalizePath — documented for Open MAGO Kit API/type reference. */
export function normalizePath(input: string, platform: string) {
  if (platform !== "win32") return input
  const resolved = win32.normalize(win32.resolve(input.replaceAll("/", "\\")))
  try {
    return realpathSync.native(resolved)
  } catch {
    return resolved
  }
}
