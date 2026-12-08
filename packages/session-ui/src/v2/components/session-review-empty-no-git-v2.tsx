/**
 * @file packages/session-ui/src/v2/components/session-review-empty-no-git-v2.tsx
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { FileIcon } from "@opencode/ui/file-icon"
import { useI18n } from "@opencode/ui/context/i18n"
import { Button } from "@opencode/ui/button"
import "./session-review-v2.css"

/** SessionReviewEmptyNoGitV2Props — documented for Open MAGO Kit API/type reference. */
export type SessionReviewEmptyNoGitV2Props = {
  pending: boolean
  onInitGit: () => void
}

/** SessionReviewEmptyNoGitV2 — documented for Open MAGO Kit API/type reference. */
export function SessionReviewEmptyNoGitV2(props: SessionReviewEmptyNoGitV2Props) {
  const i18n = useI18n()

  return (
    <div data-slot="session-review-v2-empty-no-git">
      <FileIcon node={{ path: ".gitignore", type: "file" }} mono />
      <div data-slot="session-review-v2-empty-no-git-title">{i18n.t("ui.sessionReviewV2.empty.noGit.title")}</div>
      <div data-slot="session-review-v2-empty-no-git-description">
        {i18n.t("ui.sessionReviewV2.empty.noGit.description")}
      </div>
      <Button variant="neutral" size="normal" disabled={props.pending} onClick={props.onInitGit}>
        {props.pending
          ? i18n.t("ui.sessionReviewV2.empty.noGit.actionLoading")
          : i18n.t("ui.sessionReviewV2.empty.noGit.action")}
      </Button>
    </div>
  )
}
