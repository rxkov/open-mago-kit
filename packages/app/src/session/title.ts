/**
 * @file packages/app/src/session/title.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import type { SessionInfo } from "@opencode/client/promise"
import { displayLabel } from "@opencode/util/session-title-fallback"

const pattern = /^(New session|Child session) - \d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/

/** sessionLabel — documented for Open MAGO Kit API/type reference. */
export function sessionLabel(session: Pick<SessionInfo, "title" | "parentID">) {
  return displayLabel(session)
}

/** sessionTitle — documented for Open MAGO Kit API/type reference. */
export function sessionTitle(title?: string) {
  if (!title) return title
  const match = title.match(pattern)

  return match?.[1] ?? title
}
