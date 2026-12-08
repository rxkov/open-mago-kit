/**
 * @file packages/session-ui/src/document.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import type { FileDiffInfo, SessionMessageInfo, SessionStatus } from "@opencode/client/promise"

/** SessionDocument — documented for Open MAGO Kit API/type reference. */
export type SessionDocument = {
  sessionID: string
  messages: SessionMessageInfo[]
  status: SessionStatus
  diffs: FileDiffInfo[]
}
