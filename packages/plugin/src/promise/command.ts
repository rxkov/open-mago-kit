/**
 * @file packages/plugin/src/promise/command.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import type { CommandApi } from "@opencode/client/promise/api"
import type { PromptInput } from "@opencode/schema/prompt-input"
import type { Session } from "@opencode/schema/session"
import type { SessionInbox } from "@opencode/schema/session-inbox"
import type { Transform } from "./registration.js"

/** CommandInvocation — documented for Open MAGO Kit API/type reference. */
export interface CommandInvocation {
  readonly sessionID: Session.ID
  readonly prompt: PromptInput.Prompt
  readonly delivery: SessionInbox.Delivery
}

/** CommandDefinition — documented for Open MAGO Kit API/type reference. */
export interface CommandDefinition {
  readonly name: string
  readonly description?: string
  readonly execute: (input: CommandInvocation) => Promise<void>
}

/** CommandEditor — documented for Open MAGO Kit API/type reference. */
export interface CommandEditor {
  add(definition: CommandDefinition): void
}

/** CommandDomain — documented for Open MAGO Kit API/type reference. */
export interface CommandDomain extends Pick<CommandApi, "list"> {
  readonly transform: Transform<CommandEditor>
  readonly reload: () => Promise<void>
}
