/**
 * @file packages/app/src/session/composer/session-composer-region-controller.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import type { Accessor } from "solid-js"
import type { SessionRequestModel } from "../requests/model"

/** createSessionComposerRegionController — documented for Open MAGO Kit API/type reference. */
export function createSessionComposerRegionController(input: {
  state: SessionRequestModel
  parentID: Accessor<string | undefined>
  centered: Accessor<boolean>
  onResponseSubmit: () => void
  openParent: () => void
  focusPrompt: () => void
  setPromptRef: (el: HTMLDivElement) => void
  setDockRef: (el: HTMLDivElement) => void
}) {
  return {
    state: input.state,
    centered: input.centered,
    onResponseSubmit: input.onResponseSubmit,
    openParent: input.openParent,
    focusPrompt: input.focusPrompt,
    setPromptRef: input.setPromptRef,
    setDockRef: input.setDockRef,
    parentID: input.parentID,
    child: () => !!input.parentID(),
    showComposer: () => !input.state.blocked() || !!input.parentID(),
  }
}

/** SessionComposerRegionController — documented for Open MAGO Kit API/type reference. */
export type SessionComposerRegionController = ReturnType<typeof createSessionComposerRegionController>
