/**
 * @file packages/app/src/workspaces/path-key.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { comparablePath } from "@opencode/util/path"

/** PathKey — documented for Open MAGO Kit API/type reference. */
export type PathKey = string & { _brand: "PathKey" }

/** pathKey — documented for Open MAGO Kit API/type reference. */
export const pathKey = (path: string) => comparablePath(path) as PathKey
