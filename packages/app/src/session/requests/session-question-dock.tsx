/**
 * @file packages/app/src/session/requests/session-question-dock.tsx
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { Show } from "solid-js"
import type { FormInfo } from "@opencode/client/promise"
import { useSettings } from "@/settings/model"
import { SessionQuestionDockClassic } from "./session-question-dock-classic"
import { SessionQuestionDockExperimental } from "./session-question-dock-experimental"

/** SessionQuestionDock — documented for Open MAGO Kit API/type reference. */
export function SessionQuestionDock(props: { request: FormInfo; onSubmit: () => void }) {
  const settings = useSettings()

  return (
    <Show when={settings.general.newQuestionUI()} fallback={<SessionQuestionDockClassic {...props} />}>
      <SessionQuestionDockExperimental {...props} />
    </Show>
  )
}
