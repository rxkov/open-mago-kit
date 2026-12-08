/**
 * @file packages/tui/src/routes/session/composer/context.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { createContext, useContext } from "solid-js"

/** ComposerHint — documented for Open MAGO Kit API/type reference. */
export interface ComposerHint {
  label: string
  shortcut: string
}

/** ComposerTab — documented for Open MAGO Kit API/type reference. */
export interface ComposerTab {
  id: string
  label: string
  hints?: () => ComposerHint[]
}

/** ComposerContext — documented for Open MAGO Kit API/type reference. */
export const ComposerContext = createContext<{
  register: (tab: ComposerTab) => () => void
  active: (id: string) => boolean
  close: () => void
}>()

/** useComposerTab — documented for Open MAGO Kit API/type reference. */
export function useComposerTab() {
  const ctx = useContext(ComposerContext)
  if (!ctx) throw new Error("useComposerTab must be used within a Composer")
  return ctx
}
