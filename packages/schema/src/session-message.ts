/**
 * @file packages/schema/src/session-message.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

export * as SessionMessage from "./session-message.js"

import { Schema } from "effect"
import { optional } from "./schema.js"
import { Content } from "./tool.js"
import { Location } from "./location.js"
import { Model } from "./model.js"
import { Project } from "./project.js"
import { Attachment, Prompt } from "./prompt.js"
import { DateTimeUtcFromMillis, PositiveInt, RelativePath, statics } from "./schema.js"
import { ascending } from "./identifier.js"
import { Shell as ShellSchema } from "./shell.js"
import { FinishReason } from "./llm.js"
import { SessionError } from "./session-error.js"
import { Agent } from "./agent.js"
import { Skill as SkillSchema } from "./skill.js"
import { Money } from "./money.js"
import { Snapshot } from "./snapshot.js"
import { TokenUsage } from "./token-usage.js"

/** ID — documented for Open MAGO Kit API/type reference. */
export const ID = Schema.String.check(Schema.isStartingWith("msg_")).pipe(
  Schema.brand("Session.Message.ID"),
  Schema.annotate({ identifier: "Session.Message.ID" }),
  statics((schema) => ({
    create: () => schema.make("msg_" + ascending()),
    fromEvent: (eventID: string) => schema.make(eventID.replace(/^evt_/, "msg_")),
  })),
)
/** ID — documented for Open MAGO Kit API/type reference. */
export type ID = typeof ID.Type

const Base = {
  id: ID,
  metadata: Schema.Record(Schema.String, Schema.Unknown).pipe(optional),
  time: Schema.Struct({ created: DateTimeUtcFromMillis }),
}

/**
 * Provider-owned replay data, keyed by the producing provider's metadata fields and echoed back verbatim. A tool's
 * result data is merged into its call data, so adapters must not reuse a key with a different value across the two.
 */
export const Native = Schema.Record(Schema.String, Schema.Unknown).annotate({
  identifier: "Session.Message.Native",
})
/** Native — documented for Open MAGO Kit API/type reference. */
export type Native = typeof Native.Type

/** AgentSelected — documented for Open MAGO Kit API/type reference. */
export interface AgentSelected extends Schema.Schema.Type<typeof AgentSelected> {}
/** AgentSelected — documented for Open MAGO Kit API/type reference. */
export const AgentSelected = Schema.Struct({
  ...Base,
  type: Schema.tag("agent-switched"),
  agent: Agent.ID,
  previous: Agent.ID.pipe(optional),
}).annotate({ identifier: "Session.Message.AgentSelected" })

/** ModelSelected — documented for Open MAGO Kit API/type reference. */
export interface ModelSelected extends Schema.Schema.Type<typeof ModelSelected> {}
/** ModelSelected — documented for Open MAGO Kit API/type reference. */
export const ModelSelected = Schema.Struct({
  ...Base,
  type: Schema.tag("model-switched"),
  model: Model.Ref,
  previous: Model.Ref.pipe(optional),
}).annotate({ identifier: "Session.Message.ModelSelected" })

/** LocationSwitched — documented for Open MAGO Kit API/type reference. */
export interface LocationSwitched extends Schema.Schema.Type<typeof LocationSwitched> {}
/** LocationSwitched — documented for Open MAGO Kit API/type reference. */
export const LocationSwitched = Schema.Struct({
  ...Base,
  type: Schema.tag("location-switched"),
  location: Location.Ref,
  projectID: Project.ID.pipe(optional),
  subpath: RelativePath.pipe(optional),
  previous: Schema.Struct({
    location: Location.Ref,
    projectID: Project.ID.pipe(optional),
    subpath: RelativePath.pipe(optional),
  }).pipe(optional),
}).annotate({ identifier: "Session.Message.LocationSwitched" })

/** User — documented for Open MAGO Kit API/type reference. */
export interface User extends Schema.Schema.Type<typeof User> {}
/** User — documented for Open MAGO Kit API/type reference. */
export const User = Schema.Struct({
  ...Base,
  /** Read by the session search index's SQL (`packages/core/src/session/search-index.ts`); a rename needs its `Version` bumped. */
  text: Prompt.fields.text,
  files: Prompt.fields.files,
  agents: Prompt.fields.agents,
  skills: Prompt.fields.skills,
  type: Schema.tag("user"),
}).annotate({ identifier: "Session.Message.User" })

/** A {@link User} whose files may stay on the server, for clients that opt into `experimental-media-uri`. */
export interface MediaUser extends Schema.Schema.Type<typeof MediaUser> {}
/** MediaUser — documented for Open MAGO Kit API/type reference. */
export const MediaUser = Schema.Struct({
  ...User.fields,
  files: Schema.Array(Attachment).pipe(optional),
}).annotate({ identifier: "Session.Message.MediaUser" })

/** Synthetic — documented for Open MAGO Kit API/type reference. */
export interface Synthetic extends Schema.Schema.Type<typeof Synthetic> {}
/** Synthetic — documented for Open MAGO Kit API/type reference. */
export const Synthetic = Schema.Struct({
  ...Base,
  text: Schema.String,
  description: Schema.String.pipe(optional),
  type: Schema.tag("synthetic"),
}).annotate({ identifier: "Session.Message.Synthetic" })

/** System — documented for Open MAGO Kit API/type reference. */
export interface System extends Schema.Schema.Type<typeof System> {}
/** System — documented for Open MAGO Kit API/type reference. */
export const System = Schema.Struct({
  ...Base,
  type: Schema.tag("system"),
  /** The model-facing update text, frozen at emit time. */
  text: Schema.String,
  /** A short human-readable summary for transcript display. */
  description: Schema.String.pipe(optional),
}).annotate({ identifier: "Session.Message.System" })

/** Skill — documented for Open MAGO Kit API/type reference. */
export interface Skill extends Schema.Schema.Type<typeof Skill> {}
/** Skill — documented for Open MAGO Kit API/type reference. */
export const Skill = Schema.Struct({
  ...Base,
  type: Schema.tag("skill"),
  skill: SkillSchema.ID,
  name: SkillSchema.Name,
  text: Schema.String,
}).annotate({ identifier: "Session.Message.Skill" })

/** Shell — documented for Open MAGO Kit API/type reference. */
export interface Shell extends Schema.Schema.Type<typeof Shell> {}
/** Shell — documented for Open MAGO Kit API/type reference. */
export const Shell = Schema.Struct({
  ...Base,
  type: Schema.tag("shell"),
  shellID: ShellSchema.ID,
  command: Schema.String,
  status: ShellSchema.Status,
  exit: Schema.Number.pipe(optional),
  output: ShellSchema.Output.pipe(optional),
  time: Schema.Struct({
    created: DateTimeUtcFromMillis,
    completed: DateTimeUtcFromMillis.pipe(optional),
  }),
}).annotate({ identifier: "Session.Message.Shell" })

/** ToolStateStreaming — documented for Open MAGO Kit API/type reference. */
export interface ToolStateStreaming extends Schema.Schema.Type<typeof ToolStateStreaming> {}
/** ToolStateStreaming — documented for Open MAGO Kit API/type reference. */
export const ToolStateStreaming = Schema.Struct({
  status: Schema.tag("streaming"),
  input: Schema.String,
}).annotate({ identifier: "Session.Message.ToolState.Streaming" })

/** ToolStateRunning — documented for Open MAGO Kit API/type reference. */
export interface ToolStateRunning extends Schema.Schema.Type<typeof ToolStateRunning> {}
/** ToolStateRunning — documented for Open MAGO Kit API/type reference. */
export const ToolStateRunning = Schema.Struct({
  status: Schema.tag("running"),
  input: Schema.Record(Schema.String, Schema.Unknown),
  metadata: Schema.Record(Schema.String, Schema.Json),
}).annotate({ identifier: "Session.Message.ToolState.Running" })

/** ToolStateCompleted — documented for Open MAGO Kit API/type reference. */
export interface ToolStateCompleted extends Schema.Schema.Type<typeof ToolStateCompleted> {}
/** ToolStateCompleted — documented for Open MAGO Kit API/type reference. */
export const ToolStateCompleted = Schema.Struct({
  status: Schema.tag("completed"),
  input: Schema.Record(Schema.String, Schema.Unknown),
  content: Schema.NonEmptyArray(Content),
  metadata: Schema.Record(Schema.String, Schema.Json).pipe(optional),
}).annotate({ identifier: "Session.Message.ToolState.Completed" })

/** ToolStateError — documented for Open MAGO Kit API/type reference. */
export interface ToolStateError extends Schema.Schema.Type<typeof ToolStateError> {}
/** ToolStateError — documented for Open MAGO Kit API/type reference. */
export const ToolStateError = Schema.Struct({
  status: Schema.tag("error"),
  input: Schema.Record(Schema.String, Schema.Unknown),
  error: SessionError.Error,
  content: Schema.NonEmptyArray(Content).pipe(optional),
  metadata: Schema.Record(Schema.String, Schema.Json).pipe(optional),
}).annotate({ identifier: "Session.Message.ToolState.Error" })

/** ToolState — documented for Open MAGO Kit API/type reference. */
export const ToolState = Schema.Union([ToolStateStreaming, ToolStateRunning, ToolStateCompleted, ToolStateError]).pipe(
  Schema.toTaggedUnion("status"),
)
/** ToolState — documented for Open MAGO Kit API/type reference. */
export type ToolState = ToolStateStreaming | ToolStateRunning | ToolStateCompleted | ToolStateError

/** AssistantTool — documented for Open MAGO Kit API/type reference. */
export interface AssistantTool extends Schema.Schema.Type<typeof AssistantTool> {}
/** AssistantTool — documented for Open MAGO Kit API/type reference. */
export const AssistantTool = Schema.Struct({
  type: Schema.tag("tool"),
  id: Schema.String,
  name: Schema.String,
  executed: Schema.Boolean.pipe(optional),
  native: Native.pipe(optional),
  state: ToolState,
  time: Schema.Struct({
    created: DateTimeUtcFromMillis,
    ran: DateTimeUtcFromMillis.pipe(optional),
    completed: DateTimeUtcFromMillis.pipe(optional),
  }),
}).annotate({ identifier: "Session.Message.Assistant.Tool" })

/** AssistantText — documented for Open MAGO Kit API/type reference. */
export interface AssistantText extends Schema.Schema.Type<typeof AssistantText> {}
/** AssistantText — documented for Open MAGO Kit API/type reference. */
export const AssistantText = Schema.Struct({
  type: Schema.tag("text"),
  /** Read by the session search index's SQL (`packages/core/src/session/search-index.ts`); a rename needs its `Version` bumped. */
  text: Schema.String,
  native: Native.pipe(optional),
}).annotate({ identifier: "Session.Message.Assistant.Text" })

/** AssistantReasoning — documented for Open MAGO Kit API/type reference. */
export interface AssistantReasoning extends Schema.Schema.Type<typeof AssistantReasoning> {}
/** AssistantReasoning — documented for Open MAGO Kit API/type reference. */
export const AssistantReasoning = Schema.Struct({
  type: Schema.tag("reasoning"),
  text: Schema.String,
  native: Native.pipe(optional),
  time: Schema.Struct({
    created: DateTimeUtcFromMillis,
    completed: DateTimeUtcFromMillis.pipe(optional),
  }).pipe(optional),
}).annotate({ identifier: "Session.Message.Assistant.Reasoning" })

/** AssistantContent — documented for Open MAGO Kit API/type reference. */
export const AssistantContent = Schema.Union([AssistantText, AssistantReasoning, AssistantTool]).pipe(
  Schema.toTaggedUnion("type"),
)
/** AssistantContent — documented for Open MAGO Kit API/type reference. */
export type AssistantContent = AssistantText | AssistantReasoning | AssistantTool

/** AssistantContentEncoded — documented for Open MAGO Kit API/type reference. */
export const AssistantContentEncoded = Schema.toEncoded(AssistantContent).annotate({
  identifier: "Session.Message.AssistantContent.Encoded",
})
/** AssistantContentEncoded — documented for Open MAGO Kit API/type reference. */
export type AssistantContentEncoded = typeof AssistantContentEncoded.Type

/** AssistantRetry — documented for Open MAGO Kit API/type reference. */
export interface AssistantRetry extends Schema.Schema.Type<typeof AssistantRetry> {}
/** AssistantRetry — documented for Open MAGO Kit API/type reference. */
export const AssistantRetry = Schema.Struct({
  attempt: PositiveInt,
  at: DateTimeUtcFromMillis,
  error: SessionError.Error,
}).annotate({ identifier: "Session.Message.Assistant.Retry" })

/** Assistant — documented for Open MAGO Kit API/type reference. */
export interface Assistant extends Schema.Schema.Type<typeof Assistant> {}
/** Assistant — documented for Open MAGO Kit API/type reference. */
export const Assistant = Schema.Struct({
  ...Base,
  type: Schema.tag("assistant"),
  agent: Agent.ID,
  model: Model.Ref,
  /** Read by the session search index's SQL (`packages/core/src/session/search-index.ts`); a rename needs its `Version` bumped. */
  content: AssistantContent.pipe(Schema.Array),
  snapshot: Schema.Struct({
    start: Snapshot.ID.pipe(optional),
    end: Snapshot.ID.pipe(optional),
    files: Schema.Array(RelativePath).pipe(optional),
  }).pipe(optional),
  finish: FinishReason.pipe(optional),
  rawFinish: Schema.String.pipe(optional),
  /** Step-level native data, such as a provider's reason for blocking a response. */
  native: Native.pipe(optional),
  cost: Money.USD.pipe(optional),
  tokens: TokenUsage.Info.pipe(optional),
  error: SessionError.Error.pipe(optional),
  retry: AssistantRetry.pipe(optional),
  time: Schema.Struct({
    created: DateTimeUtcFromMillis,
    /** When the provider streamed the first output token, before the rest of the response. */
    firstToken: DateTimeUtcFromMillis.pipe(optional),
    /** When the provider response body ended, before tool settlement. */
    streamed: DateTimeUtcFromMillis.pipe(optional),
    /** The session search index waits for this before indexing the message (`search-index.ts`). */
    completed: DateTimeUtcFromMillis.pipe(optional),
  }),
}).annotate({ identifier: "Session.Message.Assistant" })

const CompactionBase = { type: Schema.tag("compaction"), ...Base }

/** Usage of the compaction request itself, not the size of the resulting context. */
const CompactionUsage = {
  cost: Money.USD.pipe(optional),
  tokens: TokenUsage.Info.pipe(optional),
}

/** CompactionRunning — documented for Open MAGO Kit API/type reference. */
export interface CompactionRunning extends Schema.Schema.Type<typeof CompactionRunning> {}
/** CompactionRunning — documented for Open MAGO Kit API/type reference. */
export const CompactionRunning = Schema.Struct({
  ...CompactionBase,
  status: Schema.tag("running"),
  reason: Schema.Literals(["auto", "manual"]),
  summary: Schema.String,
}).annotate({ identifier: "Session.Message.Compaction.Running" })

/** CompactionCompleted — documented for Open MAGO Kit API/type reference. */
export interface CompactionCompleted extends Schema.Schema.Type<typeof CompactionCompleted> {}
/** CompactionCompleted — documented for Open MAGO Kit API/type reference. */
export const CompactionCompleted = Schema.Struct({
  ...CompactionBase,
  status: Schema.tag("completed"),
  reason: Schema.Literals(["auto", "manual"]),
  model: Model.Ref.pipe(optional),
  /** A provider compaction stores its replacement window in `native.messages`, replayed instead of `summary`. */
  native: Native.pipe(optional),
  /** Read by the session search index's SQL (`packages/core/src/session/search-index.ts`); a rename needs its `Version` bumped. */
  summary: Schema.String,
  ...CompactionUsage,
}).annotate({ identifier: "Session.Message.Compaction.Completed" })

/** CompactionFailed — documented for Open MAGO Kit API/type reference. */
export interface CompactionFailed extends Schema.Schema.Type<typeof CompactionFailed> {}
/** CompactionFailed — documented for Open MAGO Kit API/type reference. */
export const CompactionFailed = Schema.Struct({
  ...CompactionBase,
  status: Schema.tag("failed"),
  reason: Schema.Literals(["auto", "manual"]),
  error: SessionError.Error,
  ...CompactionUsage,
}).annotate({ identifier: "Session.Message.Compaction.Failed" })

/** Compaction — documented for Open MAGO Kit API/type reference. */
export const Compaction = Schema.Union([CompactionRunning, CompactionCompleted, CompactionFailed]).pipe(
  Schema.toTaggedUnion("status"),
  Schema.annotate({ identifier: "Session.Message.Compaction" }),
)
/** Compaction — documented for Open MAGO Kit API/type reference. */
export type Compaction = CompactionRunning | CompactionCompleted | CompactionFailed

/**
 * Marks the Session going idle: every step since the previous marker belongs to
 * one turn, including prompts steered in while it was busy. A shutdown does not
 * record one, since the resumed execution continues the same turn.
 */
export interface Idle extends Schema.Schema.Type<typeof Idle> {}
/** Idle — documented for Open MAGO Kit API/type reference. */
export const Idle = Schema.Struct({
  ...Base,
  type: Schema.tag("idle"),
  outcome: Schema.Literals(["succeeded", "failed", "interrupted"]),
  error: SessionError.Error.pipe(optional),
}).annotate({ identifier: "Session.Message.Idle" })

/** Info — documented for Open MAGO Kit API/type reference. */
export const Info = Schema.Union([
  AgentSelected,
  ModelSelected,
  LocationSwitched,
  User,
  Synthetic,
  System,
  Skill,
  Shell,
  Assistant,
  Compaction,
  Idle,
]).annotate({ identifier: "Session.Message.Info" })
/** Info — documented for Open MAGO Kit API/type reference. */
export type Info =
  | AgentSelected
  | ModelSelected
  | LocationSwitched
  | User
  | Synthetic
  | System
  | Skill
  | Shell
  | Assistant
  | Compaction
  | Idle
/** Type — documented for Open MAGO Kit API/type reference. */
export type Type = Info["type"]

/** {@link Info} with {@link MediaUser} for clients that opt into `experimental-media-uri`. */
export const MediaInfo = Schema.Union([
  AgentSelected,
  ModelSelected,
  LocationSwitched,
  MediaUser,
  Synthetic,
  System,
  Skill,
  Shell,
  Assistant,
  Compaction,
  Idle,
]).annotate({ identifier: "Session.Message.MediaInfo" })
/** MediaInfo — documented for Open MAGO Kit API/type reference. */
export type MediaInfo = Exclude<Info, User> | MediaUser
