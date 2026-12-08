/**
 * @file packages/app/src/shell/layout/session-tab-avatar.tsx
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import type { LocalProject } from "@/shell/state/layout"
import {
  displayName,
  getProjectAvatarGenerated,
  getProjectAvatarSource,
  getProjectAvatarVariant,
  ProjectAvatar,
} from "@opencode/ui/project-avatar"

// The project avatar never changes while a session works: callers show `ActivityRing` at the row's trailing edge, as
// session tabs do.
/** SessionTabAvatarView — documented for Open MAGO Kit API/type reference. */
export function SessionTabAvatarView(props: {
  project?: LocalProject
  directory: string
  unread: boolean
  label?: string
}) {
  return (
    <ProjectAvatar
      fallback={displayName(props.project ?? { worktree: props.directory })}
      src={getProjectAvatarSource(props.project?.id, props.project?.icon)}
      variant={getProjectAvatarVariant(props.project?.icon?.color)}
      generated={getProjectAvatarGenerated(props.project ?? { worktree: props.directory })}
      label={props.label}
      unread={props.unread}
    />
  )
}
