/**
 * @file packages/app/src/composer/types.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import type {
  AgentPart,
  ComposerStore,
  FileAttachmentPart,
  ImageAttachmentPart,
  PathAttachmentPart,
  Prompt,
  SkillPart,
  SessionPart,
} from "./state"

/** ComposerFilePart — documented for Open MAGO Kit API/type reference. */
export type ComposerFilePart = FileAttachmentPart

/** ComposerAgentPart — documented for Open MAGO Kit API/type reference. */
export type ComposerAgentPart = AgentPart

/** ComposerSkillPart — documented for Open MAGO Kit API/type reference. */
export type ComposerSkillPart = SkillPart

/** ComposerSessionPart — documented for Open MAGO Kit API/type reference. */
export type ComposerSessionPart = SessionPart

/** ComposerAttachment — documented for Open MAGO Kit API/type reference. */
export type ComposerAttachment = ImageAttachmentPart | PathAttachmentPart

/** ComposerPrompt — documented for Open MAGO Kit API/type reference. */
export type ComposerPrompt = Prompt

/** ComposerComment — documented for Open MAGO Kit API/type reference. */
export type ComposerComment = ComposerStore["context"]["items"][number]

/** ComposerPersistedState — documented for Open MAGO Kit API/type reference. */
export type ComposerPersistedState = ComposerStore

/** ComposerHistoryEntry — documented for Open MAGO Kit API/type reference. */
export type ComposerHistoryEntry = {
  prompt: ComposerPrompt
  metadata?: unknown
}

/** ComposerHistory — documented for Open MAGO Kit API/type reference. */
export type ComposerHistory = {
  entries: (mode: "normal" | "shell") => ComposerHistoryEntry[]
  add: (prompt: ComposerPrompt, mode: "normal" | "shell") => void
  // oxlint-disable-next-line anti-slop/no-unknown-returns -- the editor carries host-owned history metadata without interpreting it
  capture?: () => unknown
  // oxlint-disable-next-line anti-slop/no-unknown-parameters -- restore receives the same opaque value supplied by this host's capture or entries
  restore?: (metadata: unknown) => void
}

/** ComposerOption — documented for Open MAGO Kit API/type reference. */
export type ComposerOption = {
  id: string
  label: string
  providerID?: string
}

/** ComposerSuggestion — documented for Open MAGO Kit API/type reference. */
export type ComposerSuggestion = {
  id: string
  kind: "agent" | "command" | "file" | "reference" | "resource" | "skill" | "session" | "history" | "shell"
  label: string
  title?: string
  trigger?: string
  description?: string
  path?: string
  keybind?: string[]
  recent?: boolean
  history?: ComposerHistoryEntry
  mention?: ComposerFilePart | ComposerAgentPart | ComposerSkillPart | ComposerSessionPart
  source?: "history" | "path" | "ai" | "rule"
}
