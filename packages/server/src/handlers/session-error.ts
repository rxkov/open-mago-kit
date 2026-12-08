/**
 * @file packages/server/src/handlers/session-error.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { Session } from "@opencode/core/session"
import type { Snapshot } from "@opencode/core/snapshot"
import { Skill } from "@opencode/core/skill"
import { MessageNotFoundError, SessionNotFoundError, SkillLoadError, UnknownError } from "@opencode/protocol/errors"
import { Effect } from "effect"

/** missingSession — documented for Open MAGO Kit API/type reference. */
export function missingSession(error: Session.NotFoundError) {
  return new SessionNotFoundError({
    sessionID: error.sessionID,
    message: `Session not found: ${error.sessionID}`,
  })
}

/** skillLoadFailed — documented for Open MAGO Kit API/type reference. */
export function skillLoadFailed(error: Skill.LoadError) {
  return new SkillLoadError({ skill: Skill.ID.make(error.skill), message: error.message })
}

/** missingMessage — documented for Open MAGO Kit API/type reference. */
export function missingMessage(error: Session.MessageNotFoundError) {
  return new MessageNotFoundError({
    sessionID: error.sessionID,
    messageID: error.messageID,
    message: `Message not found: ${error.messageID}`,
  })
}

/** failedMessageDecode — documented for Open MAGO Kit API/type reference. */
export function failedMessageDecode(error: Session.MessageDecodeError) {
  const ref = `err_${crypto.randomUUID().slice(0, 8)}`
  return Effect.logError("failed to decode session message").pipe(
    Effect.annotateLogs({ ref, sessionID: error.sessionID, messageID: error.messageID }),
    Effect.andThen(
      Effect.fail(new UnknownError({ message: "Unexpected server error. Check server logs for details.", ref })),
    ),
  )
}

/** Snapshot repositories are host state clients cannot repair, so surface only a log reference. */
export function failedSnapshot(operation: string, sessionID: Session.ID) {
  return (error: Snapshot.Error) => {
    const ref = `err_${crypto.randomUUID().slice(0, 8)}`
    return Effect.logError(`failed to ${operation}`, { cause: error }).pipe(
      Effect.annotateLogs({ ref, sessionID }),
      Effect.andThen(
        Effect.fail(new UnknownError({ message: "Unexpected server error. Check server logs for details.", ref })),
      ),
    )
  }
}
