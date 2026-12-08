/**
 * @file packages/core/src/session/error.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

export * as SessionErrors from "./error.js"

import { Schema } from "effect"
import { Agent } from "@opencode/schema/agent"
import { Skill } from "@opencode/schema/skill"
import { SessionMessage } from "./message.js"
import { SessionSchema } from "./schema.js"
import { SessionError } from "@opencode/schema/session-error"

/** NotFoundError — documented for Open MAGO Kit API/type reference. */
export class NotFoundError extends Schema.TaggedError<NotFoundError>()("Session.NotFoundError", {
  sessionID: SessionSchema.ID,
}) {}

/** InvalidListCursorError — documented for Open MAGO Kit API/type reference. */
export class InvalidListCursorError extends Schema.TaggedError<InvalidListCursorError>()(
  "Session.InvalidListCursorError",
  {},
) {
  override get message() {
    return "Invalid cursor"
  }
}

/** MessageNotFoundError — documented for Open MAGO Kit API/type reference. */
export class MessageNotFoundError extends Schema.TaggedError<MessageNotFoundError>()("Session.MessageNotFoundError", {
  sessionID: SessionSchema.ID,
  messageID: SessionMessage.ID,
}) {}

/** ForkEmptyError — documented for Open MAGO Kit API/type reference. */
export class ForkEmptyError extends Schema.TaggedError<ForkEmptyError>()("Session.ForkEmptyError", {
  sessionID: SessionSchema.ID,
}) {
  override get message() {
    return `Cannot fork empty session: ${this.sessionID}`
  }
}

/** MessageDecodeError — documented for Open MAGO Kit API/type reference. */
export class MessageDecodeError extends Schema.TaggedError<MessageDecodeError>()("Session.MessageDecodeError", {
  sessionID: SessionSchema.ID,
  messageID: SessionMessage.ID,
}) {
  override get message() {
    return `Failed to decode message ${this.messageID} in session ${this.sessionID}`
  }
}

/** AgentNotFoundError — documented for Open MAGO Kit API/type reference. */
export class AgentNotFoundError extends Schema.TaggedError<AgentNotFoundError>()("Session.AgentNotFoundError", {
  sessionID: SessionSchema.ID,
  agent: Agent.ID,
}) {
  override get message() {
    return `Agent not found: "${this.agent}"`
  }
}

/** StepFailedError — documented for Open MAGO Kit API/type reference. */
export class StepFailedError extends Schema.TaggedError<StepFailedError>()("Session.StepFailedError", {
  error: SessionError.Error,
}) {
  override get message() {
    return this.error.message
  }
}

/** PromptConflictError — documented for Open MAGO Kit API/type reference. */
export class PromptConflictError extends Schema.TaggedError<PromptConflictError>()("Session.PromptConflictError", {
  sessionID: SessionSchema.ID,
  messageID: SessionMessage.ID,
}) {}

/** SyntheticConflictError — documented for Open MAGO Kit API/type reference. */
export class SyntheticConflictError extends Schema.TaggedError<SyntheticConflictError>()(
  "Session.SyntheticConflictError",
  {
    sessionID: SessionSchema.ID,
    inputID: SessionMessage.ID,
  },
) {}

/** AttachmentError — documented for Open MAGO Kit API/type reference. */
export class AttachmentError extends Schema.TaggedError<AttachmentError>()("Session.AttachmentError", {
  uri: Schema.String,
  message: Schema.String,
}) {}

/** CompactionConflictError — documented for Open MAGO Kit API/type reference. */
export class CompactionConflictError extends Schema.TaggedError<CompactionConflictError>()(
  "Session.CompactionConflictError",
  {
    sessionID: SessionSchema.ID,
    inputID: SessionMessage.ID,
  },
) {}

/** Experimental: a requested session cwd that cannot be used, such as a missing directory or an unknown machine. */
export class CwdError extends Schema.TaggedError<CwdError>()("Session.CwdError", {
  cwd: Schema.String,
  message: Schema.String,
}) {}

/** BusyError — documented for Open MAGO Kit API/type reference. */
export class BusyError extends Schema.TaggedError<BusyError>()("Session.BusyError", {
  sessionID: SessionSchema.ID,
}) {}

/** InboxConflictError — documented for Open MAGO Kit API/type reference. */
export class InboxConflictError extends Schema.TaggedError<InboxConflictError>()("Session.InboxConflictError", {
  sessionID: SessionSchema.ID,
  inboxID: SessionMessage.ID,
}) {}

/** SkillNotFoundError — documented for Open MAGO Kit API/type reference. */
export class SkillNotFoundError extends Schema.TaggedError<SkillNotFoundError>()("Session.SkillNotFoundError", {
  skill: Skill.ID,
}) {}
