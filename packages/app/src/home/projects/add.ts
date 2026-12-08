/**
 * @file packages/app/src/home/projects/add.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import type { ServerCtx } from "@/runtime/server/runtime"

/** addProjects — documented for Open MAGO Kit API/type reference. */
export async function addProjects(context: ServerCtx, directories: string[]) {
  const projects = await Promise.all(directories.map((directory) => context.projects.add(directory)))

  // Additions finish in any order; the first directory is the one the caller opens.
  if (projects[0]) context.projects.touch(projects[0].worktree)

  return projects[0]
}
