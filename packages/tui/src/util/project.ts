/**
 * @file packages/tui/src/util/project.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import path from "path"

/** projectName — documented for Open MAGO Kit API/type reference. */
export function projectName(project?: { canonical: string; name?: string }, fallback = "") {
  const canonical = project?.canonical ?? fallback
  if (canonical === "/") return fallback ? path.basename(fallback) : undefined
  return project?.name || path.basename(canonical)
}
