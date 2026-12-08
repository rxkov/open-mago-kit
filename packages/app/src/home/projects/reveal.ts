/**
 * @file packages/app/src/home/projects/reveal.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { useLanguage } from "@/runtime/i18n/language"
import { usePlatform } from "@/runtime/platform/platform"
import { ServerConnection, useServers } from "@/runtime/server/registry"
import { displayName } from "@opencode/ui/project-avatar"
import { errorMessage } from "@/shell/layout/helpers"
import type { LocalProject } from "@/shell/state/layout"
import { showToast } from "@/shell/notifications/toast"

/** useRevealProject — documented for Open MAGO Kit API/type reference. */
export function useRevealProject() {
  const language = useLanguage()
  const platform = usePlatform()
  const servers = useServers()

  const available = (conn: ServerConnection.Any) =>
    platform.platform === "desktop" && !!platform.revealPath && servers.local(conn)

  return {
    available,
    reveal(conn: ServerConnection.Any, project: LocalProject) {
      if (!platform.revealPath || !available(conn)) return
      void platform
        .revealPath(project.worktree)
        .then((revealed) => {
          if (revealed) return
          showToast({
            variant: "error",
            title: language.t("home.project.missing.title"),
            description: language.t("home.project.missing.description", { name: displayName(project) }),
          })
        })
        .catch((cause: unknown) =>
          showToast({
            title: language.t("common.requestFailed"),
            description: errorMessage(cause, language.t("common.requestFailed")),
          }),
        )
    },
  }
}
