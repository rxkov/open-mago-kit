/**
 * @file packages/app/src/shell/layout/project-icon.tsx
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import {
  displayName,
  getProjectAvatarGenerated,
  getProjectAvatarSource,
  getProjectAvatarVariant,
  ProjectAvatar,
  type ProjectAvatarProps,
} from "@opencode/ui/project-avatar"
import { splitProps } from "solid-js"
import type { LocalProject } from "@/shell/state/layout"

type ProjectIconProps = Omit<ProjectAvatarProps, "fallback" | "src" | "variant"> & {
  project: Pick<LocalProject, "id" | "name" | "worktree" | "icon">
  fallback?: string
  icon?: LocalProject["icon"]
}

/** ProjectIcon — documented for Open MAGO Kit API/type reference. */
export function ProjectIcon(props: ProjectIconProps) {
  const [local, rest] = splitProps(props, ["project", "fallback", "icon"])
  const icon = () => local.icon ?? local.project.icon

  return (
    <ProjectAvatar
      {...rest}
      fallback={local.fallback ?? displayName(local.project)}
      src={getProjectAvatarSource(local.project.id, icon())}
      variant={getProjectAvatarVariant(icon()?.color)}
      generated={getProjectAvatarGenerated({ ...local.project, icon: icon() })}
    />
  )
}
