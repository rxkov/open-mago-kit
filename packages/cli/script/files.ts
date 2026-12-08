/**
 * @file packages/cli/script/files.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { readdir } from "node:fs/promises"
import path from "node:path"

/** collectFiles — documented for Open MAGO Kit API/type reference. */
export async function collectFiles(root: string, current = root): Promise<string[]> {
  return (
    await Promise.all(
      (await readdir(current, { withFileTypes: true })).map(async (entry) => {
        const target = path.join(current, entry.name)
        return entry.isDirectory() ? collectFiles(root, target) : [path.relative(root, target)]
      }),
    )
  ).flat()
}
