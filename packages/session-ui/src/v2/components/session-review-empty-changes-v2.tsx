/**
 * @file packages/session-ui/src/v2/components/session-review-empty-changes-v2.tsx
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { useI18n } from "@opencode/ui/context/i18n"
import { Icon } from "@opencode/ui/icon"
import "./session-review-v2.css"

/** SessionReviewEmptyChangesV2 — documented for Open MAGO Kit API/type reference. */
export function SessionReviewEmptyChangesV2() {
  const i18n = useI18n()

  return (
    <div data-slot="session-review-v2-empty-changes">
      <Icon name="review" size="large" />
      <div data-slot="session-review-v2-empty-changes-title">{i18n.t("ui.sessionReviewV2.empty.changes.title")}</div>
      <div data-slot="session-review-v2-empty-changes-description">
        {i18n.t("ui.sessionReviewV2.empty.changes.description")}
      </div>
    </div>
  )
}
