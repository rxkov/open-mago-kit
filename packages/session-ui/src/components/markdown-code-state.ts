/**
 * @file packages/session-ui/src/components/markdown-code-state.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import type { MarkdownToken } from "./markdown-worker-protocol"

/** RenderedCodeState — documented for Open MAGO Kit API/type reference. */
export type RenderedCodeState = {
  language: string
  generation: number
  stableCount: number
  unstable: MarkdownToken[]
  raw: string
}

/** shouldResetCodeTokens — documented for Open MAGO Kit API/type reference. */
export function shouldResetCodeTokens(
  previous: RenderedCodeState | undefined,
  next: { language: string; generation: number; stableCount: number; raw: string },
) {
  return (
    !previous ||
    previous.language !== next.language ||
    previous.generation !== next.generation ||
    next.stableCount < previous.stableCount ||
    !next.raw.startsWith(previous.raw)
  )
}
