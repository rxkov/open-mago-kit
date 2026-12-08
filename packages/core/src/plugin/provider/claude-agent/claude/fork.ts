/**
 * @file packages/core/src/plugin/provider/claude-agent/claude/fork.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

export * as ClaudeFork from "./fork.js"

import { ClaudeSDK } from "./sdk.js"

/** Result — documented for Open MAGO Kit API/type reference. */
export interface Result {
  readonly sessionID: string
  readonly messages: ReadonlyMap<string, string>
}

// The SDK gives forked messages fresh UUIDs. Verify the copied prefix before mapping checkpoints onto them.
/** create — documented for Open MAGO Kit API/type reference. */
export async function create(sessionID: string, messageID: string): Promise<Result | undefined> {
  const { deleteSession, forkSession, getSessionMessages } = await ClaudeSDK.load()
  const source = await getSessionMessages(sessionID)
  const end = source.findIndex((message) => message.uuid === messageID)
  if (end < 0) return
  const fork = await forkSession(sessionID, { upToMessageId: messageID })
  try {
    const copied = await getSessionMessages(fork.sessionId)
    if (copied.length !== end + 1) throw new Error("Claude fork did not preserve the requested history boundary")
    const messages = new Map<string, string>()
    for (let i = 0; i < copied.length; i++) {
      const before = source[i]!
      const after = copied[i]!
      if (before.type !== after.type || JSON.stringify(before.message) !== JSON.stringify(after.message)) {
        throw new Error("Claude fork changed the copied conversation")
      }
      messages.set(before.uuid, after.uuid)
    }
    return { sessionID: fork.sessionId, messages }
  } catch (error) {
    await deleteSession(fork.sessionId)
    throw error
  }
}
