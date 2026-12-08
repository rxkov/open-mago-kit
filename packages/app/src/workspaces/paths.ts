/**
 * @file packages/app/src/workspaces/paths.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { containsDirectory, sameDirectory } from "@opencode/util/path"
import type { WorkspaceDefaultDestination, WorkspaceLastUsed } from "@/settings/model"
import type { SessionInfo, WorktreeDirectory } from "@opencode/client/promise"

type WorkspaceProject = {
  worktree: string
  sandboxes?: readonly string[]
  worktrees?: readonly WorktreeDirectory[]
}

/** workspaceDirectories — documented for Open MAGO Kit API/type reference. */
export function workspaceDirectories(project: WorkspaceProject) {
  return (project.sandboxes ?? []).filter((directory) => !sameDirectory(project.worktree, directory))
}

/** Every non-root directory a new session can run in, from the server inventory and the project's cached lists. */
export function workspaceSelectionDirectories(project: WorkspaceProject, listed: readonly WorktreeDirectory[]) {
  return [
    ...listed.map((item) => item.directory),
    ...(project.worktrees ?? []).map((item) => item.directory),
    ...(project.sandboxes ?? []),
  ]
    .filter((directory) => !sameDirectory(project.worktree, directory))
    .filter((directory, index, items) => items.findIndex((item) => sameDirectory(item, directory)) === index)
}

/** managedWorkspaceDirectories — documented for Open MAGO Kit API/type reference. */
export function managedWorkspaceDirectories(project: WorkspaceProject) {
  return (project.worktrees ?? [])
    .filter((worktree) => worktree.strategy !== undefined)
    .map((worktree) => worktree.directory)
    .filter((directory) => !sameDirectory(project.worktree, directory))
}

/** workspaceInventory — documented for Open MAGO Kit API/type reference. */
export function workspaceInventory<T extends WorkspaceProject & { id: string }>(projects: readonly T[]) {
  return projects.flatMap((project) =>
    managedWorkspaceDirectories(project).map((directory) => ({ directory, project })),
  )
}

/** filterWorkspaceInventory — documented for Open MAGO Kit API/type reference. */
export function filterWorkspaceInventory<T extends { project: { id: string } }>(
  workspaces: readonly T[],
  project: string,
) {
  if (project === "all") return [...workspaces]

  return workspaces.filter((workspace) => workspace.project.id === project)
}

/** sessionsForWorkspace — documented for Open MAGO Kit API/type reference. */
export function sessionsForWorkspace(sessions: readonly SessionInfo[], workspace: string) {
  return sessions
    .filter((session) => session.time.archived === undefined)
    .filter((session) => containsDirectory(workspace, session.location.directory))
    .toSorted((a, b) => b.time.updated - a.time.updated)
}

/** mergeWorkspaceSessionInventory — documented for Open MAGO Kit API/type reference. */
export function mergeWorkspaceSessionInventory(server: readonly SessionInfo[], cached: readonly SessionInfo[]) {
  const sessions = new Map(server.map((session) => [session.id, session]))
  cached.forEach((session) => {
    const current = sessions.get(session.id)

    if (!current || session.time.updated > current.time.updated) sessions.set(session.id, session)
  })

  return [...sessions.values()]
}

/** WorkspaceDeleteInspection — documented for Open MAGO Kit API/type reference. */
export type WorkspaceDeleteInspection = {
  active: boolean
  linked: boolean
  dirty: boolean
}

/** inspectWorkspaceDeletion — documented for Open MAGO Kit API/type reference. */
export function inspectWorkspaceDeletion(input: {
  workspace: string
  activeDirectory?: string
  sessions: readonly SessionInfo[]
  status: "clean" | "dirty"
}): WorkspaceDeleteInspection {
  return {
    active: !!input.activeDirectory && containsDirectory(input.workspace, input.activeDirectory),
    linked: input.sessions.some(
      (session) =>
        session.time.archived === undefined && containsDirectory(input.workspace, session.location.directory),
    ),
    dirty: input.status === "dirty",
  }
}

/** isWorkspaceDirectory — documented for Open MAGO Kit API/type reference. */
export function isWorkspaceDirectory(project: WorkspaceProject | undefined, directory: string) {
  if (!project || sameDirectory(project.worktree, directory)) return false

  return workspaceDirectories(project).some((workspace) => containsDirectory(workspace, directory))
}

/** isProjectDirectory — documented for Open MAGO Kit API/type reference. */
export function isProjectDirectory(project: WorkspaceProject | undefined, directory: string) {
  if (!project) return false

  return [project.worktree, ...(project.sandboxes ?? [])].some((root) => containsDirectory(root, directory))
}

/** isWorkspaceSelection — documented for Open MAGO Kit API/type reference. */
export function isWorkspaceSelection(project: WorkspaceProject | undefined, selection: string) {
  if (selection === "main" || selection === "create") return true

  if (!project) return false

  if (sameDirectory(project.worktree, selection)) return true

  return isWorkspaceDirectory(project, selection)
}

/** workspaceSelectionDestination — documented for Open MAGO Kit API/type reference. */
export function workspaceSelectionDestination(selection: string, projectWorktree: string) {
  return selection === "main" || sameDirectory(selection, projectWorktree) ? "main" : "create"
}

/** workspaceDefaultSelection — documented for Open MAGO Kit API/type reference. */
export function workspaceDefaultSelection(
  setting: WorkspaceDefaultDestination,
  lastUsed: WorkspaceLastUsed | undefined,
) {
  if (setting === "local") return "main"

  if (setting === "new") return "create"

  return lastUsed === "workspace" ? "create" : "main"
}
