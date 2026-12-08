/**
 * @file packages/schema/src/prompt-input.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

export * as PromptInput from "./prompt-input.js"

import { Schema } from "effect"
import { AgentAttachment, FileSource, PromptMention } from "./prompt.js"
import { optional } from "./schema.js"
import { Skill } from "./skill.js"

/** FileAttachment — documented for Open MAGO Kit API/type reference. */
export interface FileAttachment extends Schema.Schema.Type<typeof FileAttachment> {}
/** FileAttachment — documented for Open MAGO Kit API/type reference. */
export const FileAttachment = Schema.Struct({
  uri: Schema.String.annotate({
    description:
      "A file: URL on the server (a file, a directory, or ?start=N&end=M for lines of a text file), a data: URL, or a media: ref from a message. Up to 20 MB.",
  }),
  // Source metadata does not require reopening the original file.
  source: FileSource.pipe(optional),
  name: Schema.String.pipe(optional),
  description: Schema.String.pipe(optional),
  mention: PromptMention.pipe(optional),
}).annotate({ identifier: "PromptInput.FileAttachment" })

/** Prompt — documented for Open MAGO Kit API/type reference. */
export interface Prompt extends Schema.Schema.Type<typeof Prompt> {}
/** SkillAttachment — documented for Open MAGO Kit API/type reference. */
export interface SkillAttachment extends Schema.Schema.Type<typeof SkillAttachment> {}
/** SkillAttachment — documented for Open MAGO Kit API/type reference. */
export const SkillAttachment = Schema.Struct({
  id: Skill.ID,
  mention: PromptMention.pipe(optional),
}).annotate({ identifier: "PromptInput.SkillAttachment" })

/** Prompt — documented for Open MAGO Kit API/type reference. */
export const Prompt = Schema.Struct({
  text: Schema.String,
  files: Schema.Array(FileAttachment).pipe(optional),
  agents: Schema.Array(AgentAttachment).pipe(optional),
  skills: Schema.Array(SkillAttachment).pipe(optional),
}).annotate({ identifier: "PromptInput" })
