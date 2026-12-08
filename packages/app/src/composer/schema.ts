/**
 * @file packages/app/src/composer/schema.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { Schema, SchemaGetter, Struct } from "effect"
import { checksum } from "@opencode/util/encode"
import { SessionMessage } from "@opencode/schema/session-message"
import { Skill } from "@opencode/schema/skill"
import { Session } from "@opencode/schema/session"
import { Persistence } from "@/runtime/persistence/schema"
import { FileSelection, SelectedLineRange } from "@/workspaces/files/types"

const PartBase = {
  content: Schema.String,
  start: Schema.Number,
  end: Schema.Number,
}

const SourceText = Schema.Struct({ value: Schema.String, start: Schema.Number, end: Schema.Number })

const Position = Schema.Struct({ line: Schema.Number, character: Schema.Number })

const FilePartSource = Schema.Union([
  Schema.Struct({ type: Schema.Literal("file"), text: SourceText, path: Schema.String }),
  Schema.Struct({
    type: Schema.Literal("symbol"),
    text: SourceText,
    path: Schema.String,
    range: Schema.Struct({ start: Position, end: Position }),
    name: Schema.String,
    kind: Schema.Number,
  }),
  Schema.Struct({ type: Schema.Literal("resource"), text: SourceText, clientName: Schema.String, uri: Schema.String }),
])

/** TextPart — documented for Open MAGO Kit API/type reference. */
export const TextPart = Persistence.struct({ type: Schema.Literal("text"), ...PartBase })

/** TextPart — documented for Open MAGO Kit API/type reference. */
export type TextPart = typeof TextPart.Type

/** FileAttachmentPart — documented for Open MAGO Kit API/type reference. */
export const FileAttachmentPart = Persistence.struct({
  type: Schema.Literal("file"),
  ...PartBase,
  path: Schema.String,
  selection: Persistence.optional(FileSelection),
  mime: Persistence.optional(Schema.String),
  filename: Persistence.optional(Schema.String),
  description: Persistence.optional(Schema.String),
  url: Persistence.optional(Schema.String),
  source: Persistence.optional(FilePartSource),
})

/** FileAttachmentPart — documented for Open MAGO Kit API/type reference. */
export type FileAttachmentPart = typeof FileAttachmentPart.Type

/** AgentPart — documented for Open MAGO Kit API/type reference. */
export const AgentPart = Persistence.struct({ type: Schema.Literal("agent"), ...PartBase, name: Schema.String })

/** AgentPart — documented for Open MAGO Kit API/type reference. */
export type AgentPart = typeof AgentPart.Type

/** SkillPart — documented for Open MAGO Kit API/type reference. */
export const SkillPart = Persistence.struct({
  type: Schema.Literal("skill"),
  ...PartBase,
  id: Skill.ID,
  name: Skill.Name,
})

/** SkillPart — documented for Open MAGO Kit API/type reference. */
export type SkillPart = typeof SkillPart.Type

/** SessionPart — documented for Open MAGO Kit API/type reference. */
export const SessionPart = Persistence.struct({
  type: Schema.Literal("session"),
  ...PartBase,
  id: Session.ID,
})

/** SessionPart — documented for Open MAGO Kit API/type reference. */
export type SessionPart = typeof SessionPart.Type

const ImageFields = {
  type: Schema.Literal("image"),
  id: Schema.String,
  filename: Schema.String,
  sourcePath: Persistence.optional(Schema.String),
  mime: Schema.String,
}

const Image = Persistence.struct({
  ...ImageFields,
  // An empty URL is an image whose bytes are still in the draft store; see `resolveBlobUrl`.
  blob: Schema.Struct({ id: Schema.NonEmptyString, url: Schema.String.check(Schema.isPattern(/^(blob:|data:|$)/)) }),
})

// Draft storage keeps content-addressed blobs in the store until an image is shown or sent; a
// reference without a URL resolves through `resolveBlobUrl`. Legacy inline data remains usable.
/** ImageAttachmentPart — documented for Open MAGO Kit API/type reference. */
export const ImageAttachmentPart = Schema.Struct({
  ...ImageFields,
  blob: Persistence.optional(
    Schema.Struct({ id: Persistence.optional(Schema.String), url: Persistence.optional(Schema.String) }),
  ),
  dataUrl: Persistence.optional(Schema.String),
}).pipe(
  Schema.decodeTo(Schema.toType(Image), {
    decode: SchemaGetter.transform((value) => {
      const id = value.blob?.id ?? value.dataUrl ?? ""
      const url = value.blob?.url

      return {
        type: value.type,
        id: value.id,
        filename: value.filename,
        sourcePath: value.sourcePath,
        mime: value.mime,
        blob: {
          id,
          url: url?.startsWith("blob:") || url?.startsWith("data:") ? url : id.startsWith("data:") ? id : "",
        },
      }
    }),
    encode: SchemaGetter.transform((value) => value),
  }),
)

/** ImageAttachmentPart — documented for Open MAGO Kit API/type reference. */
export type ImageAttachmentPart = typeof ImageAttachmentPart.Type

// A file the model receives as a path on the server: its bytes never enter the draft store.
/** PathAttachmentPart — documented for Open MAGO Kit API/type reference. */
export const PathAttachmentPart = Persistence.struct({
  type: Schema.Literal("path"),
  id: Schema.String,
  filename: Schema.String,
  mime: Schema.String,
  path: Schema.String,
})

/** PathAttachmentPart — documented for Open MAGO Kit API/type reference. */
export type PathAttachmentPart = typeof PathAttachmentPart.Type

/** ContentPart — documented for Open MAGO Kit API/type reference. */
export const ContentPart = Schema.Union([
  TextPart,
  FileAttachmentPart,
  AgentPart,
  SkillPart,
  SessionPart,
  ImageAttachmentPart,
  PathAttachmentPart,
])

/** ContentPart — documented for Open MAGO Kit API/type reference. */
export type ContentPart = typeof ContentPart.Type

/** Prompt — documented for Open MAGO Kit API/type reference. */
export const Prompt = Persistence.array(ContentPart)

/** Prompt — documented for Open MAGO Kit API/type reference. */
export type Prompt = typeof Prompt.Type

/** PromptModel — documented for Open MAGO Kit API/type reference. */
export const PromptModel = Persistence.struct({
  providerID: Schema.String,
  modelID: Schema.String,
  variant: Persistence.optional(Schema.NullOr(Schema.String)),
})

/** PromptModel — documented for Open MAGO Kit API/type reference. */
export type PromptModel = typeof PromptModel.Type

/** FileContextItem — documented for Open MAGO Kit API/type reference. */
export const FileContextItem = Persistence.struct({
  type: Schema.Literal("file"),
  path: Schema.String,
  selection: Persistence.optional(FileSelection),
  comment: Persistence.optional(Schema.String),
  commentID: Persistence.optional(Schema.String),
  commentOrigin: Persistence.optional(Schema.Literals(["review", "file"])),
  preview: Persistence.optional(Schema.String),
  // A file restored from a sent prompt keeps the name and description it was sent with.
  name: Persistence.optional(Schema.String),
  description: Persistence.optional(Schema.String),
})

/** FileContextItem — documented for Open MAGO Kit API/type reference. */
export type FileContextItem = typeof FileContextItem.Type

const NoteFields = {
  type: Schema.Literal("note"),
  origin: Schema.String,
  label: Schema.String,
  title: Persistence.optional(Schema.String),
  subtitle: Persistence.optional(Schema.String),
  icon: Schema.String,
  subject: Schema.String,
  href: Persistence.optional(Schema.String),
  live: Persistence.optional(Persistence.struct({ subject: Schema.String, href: Persistence.optional(Schema.String) })),
  comment: Schema.String,
}

/** A plugin's comment on something other than workspace lines, as sent in message metadata. */
export const NoteComment = Persistence.struct(NoteFields)

/** NoteComment — documented for Open MAGO Kit API/type reference. */
export type NoteComment = typeof NoteComment.Type

/** NoteContextItem — documented for Open MAGO Kit API/type reference. */
export const NoteContextItem = Persistence.struct({ ...NoteFields, commentID: Schema.String })

/** NoteContextItem — documented for Open MAGO Kit API/type reference. */
export type NoteContextItem = typeof NoteContextItem.Type

/** Where text quoted from outside the timeline came from, such as a plugin's terminal. */
export const QuoteSource = Persistence.struct({
  label: Schema.String,
  icon: Schema.String,
  subject: Schema.String,
})

/** QuoteSource — documented for Open MAGO Kit API/type reference. */
export type QuoteSource = typeof QuoteSource.Type

/** Timeline coordinates kept only with the app's draft, never in quote metadata. */
export const TimelineQuoteSource = Persistence.array(
  Persistence.struct({
    partID: Schema.String,
    revealID: Schema.String,
    body: Persistence.optional(Schema.String),
    shadow: Persistence.optional(Persistence.struct({ host: Schema.Number, line: Schema.String })),
    start: Schema.Number,
    end: Schema.Number,
    text: Schema.String,
  }),
)

/** TimelineQuoteSource — documented for Open MAGO Kit API/type reference. */
export type TimelineQuoteSource = typeof TimelineQuoteSource.Type

const QuoteFields = {
  type: Schema.Literal("quote"),
  text: Schema.String,
  comment: Persistence.optional(Schema.String),
  source: Persistence.optional(QuoteSource),
}

/**
 * Plain text the user quoted, with an optional comment, as sent in message metadata. Without a source it was quoted
 * from the session timeline.
 */
export const QuoteComment = Persistence.struct(QuoteFields)

/** QuoteComment — documented for Open MAGO Kit API/type reference. */
export type QuoteComment = typeof QuoteComment.Type

/** QuoteContextItem — documented for Open MAGO Kit API/type reference. */
export const QuoteContextItem = Persistence.struct({ ...QuoteFields, commentID: Schema.String })

/** QuoteContextItem — documented for Open MAGO Kit API/type reference. */
export type QuoteContextItem = typeof QuoteContextItem.Type

/** ContextItem — documented for Open MAGO Kit API/type reference. */
export type ContextItem = FileContextItem | NoteContextItem | QuoteContextItem

/** A note's live part names state inside the app process that attached it; anything that may outlive it drops it. */
export function durableNote<Note extends NoteComment>(note: Note) {
  return Struct.omit(note, ["live"])
}

// Legacy data: desktop builds before plugin notes stored browser element comments as their own type, in drafts
// and in message metadata. They read as the browser plugin's note, without the element ref of their process.
const LegacyBrowserComment = Persistence.struct({
  type: Schema.Literal("browser"),
  tabID: Schema.String,
  url: Schema.String,
  title: Persistence.optional(Schema.String),
  element: Persistence.struct({
    ref: Persistence.optional(Schema.String),
    selector: Schema.String,
    label: Schema.String,
    role: Persistence.optional(Schema.String),
    name: Persistence.optional(Schema.String),
    text: Persistence.optional(Schema.String),
  }),
  comment: Schema.String,
})

/** LegacyBrowserNote — documented for Open MAGO Kit API/type reference. */
export const LegacyBrowserNote = LegacyBrowserComment.pipe(
  Schema.decodeTo(Schema.toType(NoteComment), {
    decode: SchemaGetter.transform(legacyBrowserNote),
    encode: SchemaGetter.forbidden(() => "Legacy browser comments are read-only"),
  }),
)

// The subject those builds sent for an element whose ref no longer applies.
function legacyBrowserNote(item: typeof LegacyBrowserComment.Type): NoteComment {
  const element = item.element

  const details = [
    element.role ? `role ${element.role}` : undefined,
    element.name ? `accessible name ${JSON.stringify(element.name)}` : undefined,
    element.text && element.text !== element.name ? `text ${JSON.stringify(element.text.slice(0, 80))}` : undefined,
    element.selector
      ? `selector ${JSON.stringify(element.selector)}${element.selector.includes(" >>> ") ? ' (">>>" enters a shadow root)' : ""}`
      : undefined,
  ].filter((detail) => detail !== undefined)

  return {
    type: "note",
    origin: "browser",
    label: element.label,
    icon: "select-element",
    subject: `the ${JSON.stringify(element.label)} element in browser tab ${item.tabID} at ${item.url}${details.length ? ` (${details.join("; ")})` : ""}`,
    href: item.tabID,
    comment: item.comment,
  }
}

/** contextItemKey — documented for Open MAGO Kit API/type reference. */
export function contextItemKey(item: ContextItem) {
  if (item.type === "note") return `note:${item.origin}:c=${item.commentID}`

  if (item.type === "quote") return `quote:c=${item.commentID}`
  const key = `${item.type}:${item.path}:${item.selection?.startLine}:${item.selection?.endLine}`

  if (item.commentID) return `${key}:c=${item.commentID}`
  const comment = item.comment?.trim()

  if (!comment) return key
  const digest = checksum(comment) ?? comment

  return `${key}:c=${digest.slice(0, 8)}`
}

const FileContextEntry = Schema.Struct({ ...FileContextItem.fields, key: Persistence.optional(Schema.String) }).pipe(
  Schema.decodeTo(Persistence.struct({ ...FileContextItem.fields, key: Schema.String }).pipe(Schema.toType), {
    decode: SchemaGetter.transform((item) => ({ ...item, key: contextItemKey(item) })),
    encode: SchemaGetter.transform((item) => item),
  }),
)

const NoteContextEntry = Schema.Struct({
  ...NoteContextItem.fields,
  key: Persistence.optional(Schema.String),
}).pipe(
  Schema.decodeTo(Persistence.struct({ ...NoteContextItem.fields, key: Schema.String }).pipe(Schema.toType), {
    // A stored draft can outlive the app process that attached the note.
    decode: SchemaGetter.transform((item) => ({ ...durableNote(item), key: contextItemKey(item) })),
    encode: SchemaGetter.transform((item) => item),
  }),
)

const QuoteContextEntry = Schema.Struct({
  ...QuoteContextItem.fields,
  key: Persistence.optional(Schema.String),
}).pipe(
  Schema.decodeTo(Persistence.struct({ ...QuoteContextItem.fields, key: Schema.String }).pipe(Schema.toType), {
    decode: SchemaGetter.transform((item) => ({ ...item, key: contextItemKey(item) })),
    encode: SchemaGetter.transform((item) => item),
  }),
)

const LegacyBrowserContextEntry = Schema.Struct({
  ...LegacyBrowserComment.fields,
  commentID: Schema.String,
  key: Persistence.optional(Schema.String),
}).pipe(
  Schema.decodeTo(Persistence.struct({ ...NoteContextItem.fields, key: Schema.String }).pipe(Schema.toType), {
    decode: SchemaGetter.transform((item) => {
      const note = { ...legacyBrowserNote(item), commentID: item.commentID }

      return { ...note, key: contextItemKey(note) }
    }),
    encode: SchemaGetter.forbidden(() => "Legacy browser comments are read-only"),
  }),
)

const ContextEntry = Schema.Union([FileContextEntry, NoteContextEntry, QuoteContextEntry, LegacyBrowserContextEntry])

/** DEFAULT_PROMPT — documented for Open MAGO Kit API/type reference. */
export const DEFAULT_PROMPT: Prompt = [{ type: "text", content: "", start: 0, end: 0 }]

/** ComposerStore — documented for Open MAGO Kit API/type reference. */
export const ComposerStore = Persistence.struct({
  prompt: Prompt.pipe(
    Schema.decode({
      decode: SchemaGetter.transform((prompt) =>
        prompt.length ? prompt : DEFAULT_PROMPT.map((part) => ({ ...part })),
      ),
      encode: SchemaGetter.transform((prompt) => prompt),
    }),
  ),
  cursor: Persistence.optional(
    Schema.Finite.pipe(
      Schema.decode({
        decode: SchemaGetter.transform((cursor) => Math.max(0, cursor)),
        encode: SchemaGetter.transform((cursor) => cursor),
      }),
    ),
  ),
  model: Persistence.optional(PromptModel),
  mode: Persistence.optional(Schema.Literals(["normal", "shell"])),
  // A retry stored before it carried its payload's fingerprint cannot prove its payload, so it reads as none.
  retry: Persistence.optional(Schema.Struct({ id: SessionMessage.ID, fingerprint: Schema.NonEmptyString })),
  context: Persistence.struct({ items: Persistence.array(ContextEntry) }),
  quoteSources: Persistence.optional(Persistence.record(Schema.UndefinedOr(TimelineQuoteSource))),
})

/** ComposerStore — documented for Open MAGO Kit API/type reference. */
export type ComposerStore = typeof ComposerStore.Type

/** LineComment — documented for Open MAGO Kit API/type reference. */
export const LineComment = Persistence.struct({
  id: Schema.String,
  file: Schema.String,
  selection: SelectedLineRange,
  comment: Schema.String,
  time: Schema.Number,
})

/** LineComment — documented for Open MAGO Kit API/type reference. */
export type LineComment = typeof LineComment.Type

/** CommentStore — documented for Open MAGO Kit API/type reference. */
export const CommentStore = Persistence.struct({
  comments: Schema.Record(Schema.String, Persistence.entry(Persistence.array(LineComment))),
})

/** CommentStore — documented for Open MAGO Kit API/type reference. */
export type CommentStore = typeof CommentStore.Type

/** PromptHistoryComment — documented for Open MAGO Kit API/type reference. */
export const PromptHistoryComment = Persistence.struct({
  id: Schema.String,
  path: Schema.String,
  selection: SelectedLineRange,
  comment: Schema.String,
  time: Schema.Number,
  origin: Persistence.optional(Schema.Literals(["review", "file"])),
  preview: Persistence.optional(Schema.String),
})

/** PromptHistoryComment — documented for Open MAGO Kit API/type reference. */
export type PromptHistoryComment = typeof PromptHistoryComment.Type

// History entries require a prompt array; only its individual parts recover.
const HistoryPrompt = Schema.Array(Persistence.fallback(Schema.UndefinedOr(ContentPart), () => undefined)).pipe(
  Schema.decodeTo(Schema.toType(Prompt), {
    decode: SchemaGetter.transform((parts) => parts.filter((part) => part !== undefined)),
    encode: SchemaGetter.transform((parts) => parts),
  }),
)

const HistoryEntry = Schema.Struct({ prompt: HistoryPrompt, comments: Persistence.array(PromptHistoryComment) })

/** PromptHistoryEntry — documented for Open MAGO Kit API/type reference. */
export const PromptHistoryEntry = Schema.Union([HistoryEntry, HistoryPrompt]).pipe(
  Schema.decodeTo(Schema.toType(HistoryEntry), {
    decode: SchemaGetter.transform((entry) => ("prompt" in entry ? entry : { prompt: entry, comments: [] })),
    encode: SchemaGetter.transform((entry) => entry),
  }),
)

/** PromptHistoryEntry — documented for Open MAGO Kit API/type reference. */
export type PromptHistoryEntry = typeof PromptHistoryEntry.Type

/** PromptHistoryState — documented for Open MAGO Kit API/type reference. */
export const PromptHistoryState = Persistence.struct({ entries: Persistence.array(PromptHistoryEntry) })
