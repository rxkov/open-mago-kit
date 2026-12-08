/**
 * @file packages/schema/src/v1/session.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

export * as SessionV1 from "./session.js"

import { Effect, Schema, Types } from "effect"
import { durable, ephemeral, inventory } from "../event.js"
import { Project } from "../project.js"
import { Provider } from "../provider.js"
import { Model } from "../model.js"
import { NonNegativeInt, optional, statics } from "../schema.js"
import { ascending } from "../identifier.js"
import { SessionID } from "../session-id.js"
import { WorkspaceID } from "../workspace-id.js"
import { PermissionV1 } from "./permission.js"
import { FileDiff } from "../file-diff.js"

const Timestamp = Schema.Finite.check(Schema.isGreaterThanOrEqualTo(0))

/** MessageID — documented for Open MAGO Kit API/type reference. */
export const MessageID = Schema.String.check(Schema.isStartingWith("msg")).pipe(
  Schema.brand("SessionV1.MessageID"),
  statics((schema) => ({ ascending: (id?: string) => schema.make(id ?? "msg_" + ascending()) })),
)
/** MessageID — documented for Open MAGO Kit API/type reference. */
export type MessageID = typeof MessageID.Type

/** PartID — documented for Open MAGO Kit API/type reference. */
export const PartID = Schema.String.check(Schema.isStartingWith("prt")).pipe(
  Schema.brand("SessionV1.PartID"),
  statics((schema) => ({ ascending: (id?: string) => schema.make(id ?? "prt_" + ascending()) })),
)
/** PartID — documented for Open MAGO Kit API/type reference. */
export type PartID = typeof PartID.Type

const namedError = <Name extends string, Fields extends Schema.Struct.Fields>(name: Name, fields: Fields) => {
  const schema = Schema.Struct({ name: Schema.Literal(name), data: Schema.Struct(fields) }).annotate({
    identifier: name,
  })
  return { Schema: schema, EffectSchema: schema }
}

/** OutputLengthError — documented for Open MAGO Kit API/type reference. */
export const OutputLengthError = namedError("MessageOutputLengthError", {})

/** AuthError — documented for Open MAGO Kit API/type reference. */
export const AuthError = namedError("ProviderAuthError", {
  providerID: Schema.String,
  message: Schema.String,
})

/** AbortedError — documented for Open MAGO Kit API/type reference. */
export const AbortedError = namedError("MessageAbortedError", { message: Schema.String })
/** StructuredOutputError — documented for Open MAGO Kit API/type reference. */
export const StructuredOutputError = namedError("StructuredOutputError", {
  message: Schema.String,
  retries: NonNegativeInt,
})
/** APIError — documented for Open MAGO Kit API/type reference. */
export const APIError = namedError("APIError", {
  message: Schema.String,
  statusCode: Schema.optional(NonNegativeInt),
  isRetryable: Schema.Boolean,
  responseHeaders: Schema.optional(Schema.Record(Schema.String, Schema.String)),
  responseBody: Schema.optional(Schema.String),
  metadata: Schema.optional(Schema.Record(Schema.String, Schema.String)),
})
/** APIError — documented for Open MAGO Kit API/type reference. */
export type APIError = Schema.Schema.Type<typeof APIError.Schema>
/** ContextOverflowError — documented for Open MAGO Kit API/type reference. */
export const ContextOverflowError = namedError("ContextOverflowError", {
  message: Schema.String,
  responseBody: Schema.optional(Schema.String),
})
/** ContentFilterError — documented for Open MAGO Kit API/type reference. */
export const ContentFilterError = namedError("ContentFilterError", {
  message: Schema.String,
})

/** OutputFormatText — documented for Open MAGO Kit API/type reference. */
export class OutputFormatText extends Schema.Class<OutputFormatText>("OutputFormatText")({
  type: Schema.Literal("text"),
}) {}

/** OutputFormatJsonSchema — documented for Open MAGO Kit API/type reference. */
export class OutputFormatJsonSchema extends Schema.Class<OutputFormatJsonSchema>("OutputFormatJsonSchema")({
  type: Schema.Literal("json_schema"),
  schema: Schema.Record(Schema.String, Schema.Any).annotate({ identifier: "SessionV1.JSONSchema" }),
  retryCount: NonNegativeInt.pipe(Schema.optional, Schema.withDecodingDefault(Effect.succeed(2))),
}) {}

/** Format — documented for Open MAGO Kit API/type reference. */
export const Format = Schema.Union([OutputFormatText, OutputFormatJsonSchema]).annotate({
  discriminator: "type",
  identifier: "SessionV1.OutputFormat",
})
/** OutputFormat — documented for Open MAGO Kit API/type reference. */
export type OutputFormat = Schema.Schema.Type<typeof Format>

const partBase = {
  id: PartID,
  sessionID: SessionID,
  messageID: MessageID,
}

/** SnapshotPart — documented for Open MAGO Kit API/type reference. */
export const SnapshotPart = Schema.Struct({
  ...partBase,
  type: Schema.Literal("snapshot"),
  snapshot: Schema.String,
}).annotate({ identifier: "SessionV1.SnapshotPart" })
/** SnapshotPart — documented for Open MAGO Kit API/type reference. */
export type SnapshotPart = Types.DeepMutable<Schema.Schema.Type<typeof SnapshotPart>>

/** PatchPart — documented for Open MAGO Kit API/type reference. */
export const PatchPart = Schema.Struct({
  ...partBase,
  type: Schema.Literal("patch"),
  hash: Schema.String,
  files: Schema.Array(Schema.String),
}).annotate({ identifier: "SessionV1.PatchPart" })
/** PatchPart — documented for Open MAGO Kit API/type reference. */
export type PatchPart = Types.DeepMutable<Schema.Schema.Type<typeof PatchPart>>

/** TextPart — documented for Open MAGO Kit API/type reference. */
export const TextPart = Schema.Struct({
  ...partBase,
  type: Schema.Literal("text"),
  text: Schema.String,
  synthetic: Schema.optional(Schema.Boolean),
  ignored: Schema.optional(Schema.Boolean),
  time: Schema.optional(
    Schema.Struct({
      start: NonNegativeInt,
      end: Schema.optional(NonNegativeInt),
    }),
  ),
  metadata: Schema.optional(Schema.Record(Schema.String, Schema.Any)),
}).annotate({ identifier: "SessionV1.TextPart" })
/** TextPart — documented for Open MAGO Kit API/type reference. */
export type TextPart = Types.DeepMutable<Schema.Schema.Type<typeof TextPart>>

/** ReasoningPart — documented for Open MAGO Kit API/type reference. */
export const ReasoningPart = Schema.Struct({
  ...partBase,
  type: Schema.Literal("reasoning"),
  text: Schema.String,
  metadata: Schema.optional(Schema.Record(Schema.String, Schema.Any)),
  time: Schema.Struct({
    start: NonNegativeInt,
    end: Schema.optional(NonNegativeInt),
  }),
}).annotate({ identifier: "SessionV1.ReasoningPart" })
/** ReasoningPart — documented for Open MAGO Kit API/type reference. */
export type ReasoningPart = Types.DeepMutable<Schema.Schema.Type<typeof ReasoningPart>>

const filePartSourceBase = {
  text: Schema.Struct({
    value: Schema.String,
    start: Schema.Finite,
    end: Schema.Finite,
  }).annotate({ identifier: "SessionV1.FilePartSourceText" }),
}

/** Range — documented for Open MAGO Kit API/type reference. */
export const Range = Schema.Struct({
  start: Schema.Struct({ line: NonNegativeInt, character: NonNegativeInt }),
  end: Schema.Struct({ line: NonNegativeInt, character: NonNegativeInt }),
}).annotate({ identifier: "SessionV1.Range" })
/** Range — documented for Open MAGO Kit API/type reference. */
export type Range = typeof Range.Type

/** FileSource — documented for Open MAGO Kit API/type reference. */
export const FileSource = Schema.Struct({
  ...filePartSourceBase,
  type: Schema.Literal("file"),
  path: Schema.String,
}).annotate({ identifier: "SessionV1.FileSource" })

/** SymbolSource — documented for Open MAGO Kit API/type reference. */
export const SymbolSource = Schema.Struct({
  ...filePartSourceBase,
  type: Schema.Literal("symbol"),
  path: Schema.String,
  range: Range,
  name: Schema.String,
  kind: NonNegativeInt,
}).annotate({ identifier: "SessionV1.SymbolSource" })

/** ResourceSource — documented for Open MAGO Kit API/type reference. */
export const ResourceSource = Schema.Struct({
  ...filePartSourceBase,
  type: Schema.Literal("resource"),
  clientName: Schema.String,
  uri: Schema.String,
}).annotate({ identifier: "SessionV1.ResourceSource" })

/** FilePartSource — documented for Open MAGO Kit API/type reference. */
export const FilePartSource = Schema.Union([FileSource, SymbolSource, ResourceSource]).annotate({
  discriminator: "type",
  identifier: "SessionV1.FilePartSource",
})

/** FilePart — documented for Open MAGO Kit API/type reference. */
export const FilePart = Schema.Struct({
  ...partBase,
  type: Schema.Literal("file"),
  mime: Schema.String,
  filename: Schema.optional(Schema.String),
  url: Schema.String,
  source: Schema.optional(FilePartSource),
}).annotate({ identifier: "SessionV1.FilePart" })
/** FilePart — documented for Open MAGO Kit API/type reference. */
export type FilePart = Types.DeepMutable<Schema.Schema.Type<typeof FilePart>>

/** AgentPart — documented for Open MAGO Kit API/type reference. */
export const AgentPart = Schema.Struct({
  ...partBase,
  type: Schema.Literal("agent"),
  name: Schema.String,
  source: Schema.optional(
    Schema.Struct({
      value: Schema.String,
      start: NonNegativeInt,
      end: NonNegativeInt,
    }),
  ),
}).annotate({ identifier: "SessionV1.AgentPart" })
/** AgentPart — documented for Open MAGO Kit API/type reference. */
export type AgentPart = Types.DeepMutable<Schema.Schema.Type<typeof AgentPart>>

/** CompactionPart — documented for Open MAGO Kit API/type reference. */
export const CompactionPart = Schema.Struct({
  ...partBase,
  type: Schema.Literal("compaction"),
  auto: Schema.Boolean,
  overflow: Schema.optional(Schema.Boolean),
  tail_start_id: Schema.optional(MessageID),
}).annotate({ identifier: "SessionV1.CompactionPart" })
/** CompactionPart — documented for Open MAGO Kit API/type reference. */
export type CompactionPart = Types.DeepMutable<Schema.Schema.Type<typeof CompactionPart>>

/** SubtaskPart — documented for Open MAGO Kit API/type reference. */
export const SubtaskPart = Schema.Struct({
  ...partBase,
  type: Schema.Literal("subtask"),
  prompt: Schema.String,
  description: Schema.String,
  agent: Schema.String,
  model: Schema.optional(
    Schema.Struct({
      providerID: Provider.ID,
      modelID: Model.ID,
    }),
  ),
  command: Schema.optional(Schema.String),
}).annotate({ identifier: "SessionV1.SubtaskPart" })
/** SubtaskPart — documented for Open MAGO Kit API/type reference. */
export type SubtaskPart = Types.DeepMutable<Schema.Schema.Type<typeof SubtaskPart>>

/** RetryPart — documented for Open MAGO Kit API/type reference. */
export const RetryPart = Schema.Struct({
  ...partBase,
  type: Schema.Literal("retry"),
  attempt: NonNegativeInt,
  error: APIError.EffectSchema,
  time: Schema.Struct({
    created: NonNegativeInt,
  }),
}).annotate({ identifier: "SessionV1.RetryPart" })
/** RetryPart — documented for Open MAGO Kit API/type reference. */
export type RetryPart = Omit<Types.DeepMutable<Schema.Schema.Type<typeof RetryPart>>, "error"> & {
  error: APIError
}

/** StepStartPart — documented for Open MAGO Kit API/type reference. */
export const StepStartPart = Schema.Struct({
  ...partBase,
  type: Schema.Literal("step-start"),
  snapshot: Schema.optional(Schema.String),
}).annotate({ identifier: "SessionV1.StepStartPart" })
/** StepStartPart — documented for Open MAGO Kit API/type reference. */
export type StepStartPart = Types.DeepMutable<Schema.Schema.Type<typeof StepStartPart>>

/** StepFinishPart — documented for Open MAGO Kit API/type reference. */
export const StepFinishPart = Schema.Struct({
  ...partBase,
  type: Schema.Literal("step-finish"),
  reason: Schema.String,
  snapshot: Schema.optional(Schema.String),
  cost: Schema.Finite,
  tokens: Schema.Struct({
    total: Schema.optional(Schema.Finite),
    input: Schema.Finite,
    output: Schema.Finite,
    reasoning: Schema.Finite,
    cache: Schema.Struct({
      read: Schema.Finite,
      write: Schema.Finite,
    }),
  }),
}).annotate({ identifier: "SessionV1.StepFinishPart" })
/** StepFinishPart — documented for Open MAGO Kit API/type reference. */
export type StepFinishPart = Types.DeepMutable<Schema.Schema.Type<typeof StepFinishPart>>

/** ToolStatePending — documented for Open MAGO Kit API/type reference. */
export const ToolStatePending = Schema.Struct({
  status: Schema.Literal("pending"),
  input: Schema.Record(Schema.String, Schema.Any),
  raw: Schema.String,
}).annotate({ identifier: "SessionV1.ToolStatePending" })
/** ToolStatePending — documented for Open MAGO Kit API/type reference. */
export type ToolStatePending = Types.DeepMutable<Schema.Schema.Type<typeof ToolStatePending>>

/** ToolStateRunning — documented for Open MAGO Kit API/type reference. */
export const ToolStateRunning = Schema.Struct({
  status: Schema.Literal("running"),
  input: Schema.Record(Schema.String, Schema.Any),
  title: Schema.optional(Schema.String),
  metadata: Schema.optional(Schema.Record(Schema.String, Schema.Any)),
  time: Schema.Struct({
    start: NonNegativeInt,
  }),
}).annotate({ identifier: "SessionV1.ToolStateRunning" })
/** ToolStateRunning — documented for Open MAGO Kit API/type reference. */
export type ToolStateRunning = Types.DeepMutable<Schema.Schema.Type<typeof ToolStateRunning>>

/** ToolStateCompleted — documented for Open MAGO Kit API/type reference. */
export const ToolStateCompleted = Schema.Struct({
  status: Schema.Literal("completed"),
  input: Schema.Record(Schema.String, Schema.Any),
  output: Schema.String,
  title: Schema.String,
  metadata: Schema.Record(Schema.String, Schema.Any),
  time: Schema.Struct({
    start: NonNegativeInt,
    end: NonNegativeInt,
    compacted: Schema.optional(NonNegativeInt),
  }),
  attachments: Schema.optional(Schema.Array(FilePart)),
}).annotate({ identifier: "SessionV1.ToolStateCompleted" })
/** ToolStateCompleted — documented for Open MAGO Kit API/type reference. */
export type ToolStateCompleted = Types.DeepMutable<Schema.Schema.Type<typeof ToolStateCompleted>>

/** ToolStateError — documented for Open MAGO Kit API/type reference. */
export const ToolStateError = Schema.Struct({
  status: Schema.Literal("error"),
  input: Schema.Record(Schema.String, Schema.Any),
  error: Schema.String,
  metadata: Schema.optional(Schema.Record(Schema.String, Schema.Any)),
  time: Schema.Struct({
    start: NonNegativeInt,
    end: NonNegativeInt,
  }),
}).annotate({ identifier: "SessionV1.ToolStateError" })
/** ToolStateError — documented for Open MAGO Kit API/type reference. */
export type ToolStateError = Types.DeepMutable<Schema.Schema.Type<typeof ToolStateError>>

/** ToolState — documented for Open MAGO Kit API/type reference. */
export const ToolState = Schema.Union([
  ToolStatePending,
  ToolStateRunning,
  ToolStateCompleted,
  ToolStateError,
]).annotate({
  discriminator: "status",
  identifier: "SessionV1.ToolState",
})
/** ToolState — documented for Open MAGO Kit API/type reference. */
export type ToolState = ToolStatePending | ToolStateRunning | ToolStateCompleted | ToolStateError

/** ToolPart — documented for Open MAGO Kit API/type reference. */
export const ToolPart = Schema.Struct({
  ...partBase,
  type: Schema.Literal("tool"),
  callID: Schema.String,
  tool: Schema.String,
  state: ToolState,
  metadata: Schema.optional(Schema.Record(Schema.String, Schema.Any)),
}).annotate({ identifier: "SessionV1.ToolPart" })
/** ToolPart — documented for Open MAGO Kit API/type reference. */
export type ToolPart = Omit<Types.DeepMutable<Schema.Schema.Type<typeof ToolPart>>, "state"> & {
  state: ToolState
}

const messageBase = {
  id: MessageID,
  sessionID: partBase.sessionID,
}

/** User — documented for Open MAGO Kit API/type reference. */
export const User = Schema.Struct({
  ...messageBase,
  role: Schema.Literal("user"),
  time: Schema.Struct({
    created: Timestamp,
  }),
  format: Schema.optional(Format),
  summary: Schema.optional(
    Schema.Struct({
      title: Schema.optional(Schema.String),
      body: Schema.optional(Schema.String),
      diffs: Schema.Array(FileDiff.LegacyInfo),
    }),
  ),
  agent: Schema.String,
  model: Schema.Struct({
    providerID: Provider.ID,
    modelID: Model.ID,
    variant: Schema.optional(Schema.String),
  }),
  system: Schema.optional(Schema.String),
  tools: Schema.optional(Schema.Record(Schema.String, Schema.Boolean)),
}).annotate({ identifier: "SessionV1.UserMessage" })
/** User — documented for Open MAGO Kit API/type reference. */
export type User = Types.DeepMutable<Schema.Schema.Type<typeof User>>

/** Part — documented for Open MAGO Kit API/type reference. */
export const Part = Schema.Union([
  TextPart,
  SubtaskPart,
  ReasoningPart,
  FilePart,
  ToolPart,
  StepStartPart,
  StepFinishPart,
  SnapshotPart,
  PatchPart,
  AgentPart,
  RetryPart,
  CompactionPart,
]).annotate({ discriminator: "type", identifier: "SessionV1.Part" })
/** Part — documented for Open MAGO Kit API/type reference. */
export type Part =
  | TextPart
  | SubtaskPart
  | ReasoningPart
  | FilePart
  | ToolPart
  | StepStartPart
  | StepFinishPart
  | SnapshotPart
  | PatchPart
  | AgentPart
  | RetryPart
  | CompactionPart

const AssistantErrorSchema = Schema.Union([
  AuthError.EffectSchema,
  namedError("UnknownError", { message: Schema.String, ref: Schema.optional(Schema.String) }).EffectSchema,
  OutputLengthError.EffectSchema,
  AbortedError.EffectSchema,
  StructuredOutputError.EffectSchema,
  ContextOverflowError.EffectSchema,
  ContentFilterError.EffectSchema,
  APIError.EffectSchema,
]).annotate({ discriminator: "name" })
type AssistantError = Schema.Schema.Type<typeof AssistantErrorSchema>

/** TextPartInput — documented for Open MAGO Kit API/type reference. */
export const TextPartInput = Schema.Struct({
  id: Schema.optional(PartID),
  type: Schema.Literal("text"),
  text: Schema.String,
  synthetic: Schema.optional(Schema.Boolean),
  ignored: Schema.optional(Schema.Boolean),
  time: Schema.optional(
    Schema.Struct({
      start: NonNegativeInt,
      end: Schema.optional(NonNegativeInt),
    }),
  ),
  metadata: Schema.optional(Schema.Record(Schema.String, Schema.Any)),
}).annotate({ identifier: "SessionV1.TextPartInput" })
/** TextPartInput — documented for Open MAGO Kit API/type reference. */
export type TextPartInput = Types.DeepMutable<Schema.Schema.Type<typeof TextPartInput>>

/** FilePartInput — documented for Open MAGO Kit API/type reference. */
export const FilePartInput = Schema.Struct({
  id: Schema.optional(PartID),
  type: Schema.Literal("file"),
  mime: Schema.String,
  filename: Schema.optional(Schema.String),
  url: Schema.String,
  source: Schema.optional(FilePartSource),
}).annotate({ identifier: "SessionV1.FilePartInput" })
/** FilePartInput — documented for Open MAGO Kit API/type reference. */
export type FilePartInput = Types.DeepMutable<Schema.Schema.Type<typeof FilePartInput>>

/** AgentPartInput — documented for Open MAGO Kit API/type reference. */
export const AgentPartInput = Schema.Struct({
  id: Schema.optional(PartID),
  type: Schema.Literal("agent"),
  name: Schema.String,
  source: Schema.optional(
    Schema.Struct({
      value: Schema.String,
      start: NonNegativeInt,
      end: NonNegativeInt,
    }),
  ),
}).annotate({ identifier: "SessionV1.AgentPartInput" })
/** AgentPartInput — documented for Open MAGO Kit API/type reference. */
export type AgentPartInput = Types.DeepMutable<Schema.Schema.Type<typeof AgentPartInput>>

/** SubtaskPartInput — documented for Open MAGO Kit API/type reference. */
export const SubtaskPartInput = Schema.Struct({
  id: Schema.optional(PartID),
  type: Schema.Literal("subtask"),
  prompt: Schema.String,
  description: Schema.String,
  agent: Schema.String,
  model: Schema.optional(
    Schema.Struct({
      providerID: Provider.ID,
      modelID: Model.ID,
    }),
  ),
  command: Schema.optional(Schema.String),
}).annotate({ identifier: "SessionV1.SubtaskPartInput" })
/** SubtaskPartInput — documented for Open MAGO Kit API/type reference. */
export type SubtaskPartInput = Types.DeepMutable<Schema.Schema.Type<typeof SubtaskPartInput>>

/** Assistant — documented for Open MAGO Kit API/type reference. */
export const Assistant = Schema.Struct({
  ...messageBase,
  role: Schema.Literal("assistant"),
  time: Schema.Struct({
    created: NonNegativeInt,
    completed: Schema.optional(NonNegativeInt),
  }),
  error: Schema.optional(AssistantErrorSchema),
  parentID: MessageID,
  modelID: Model.ID,
  providerID: Provider.ID,
  mode: Schema.String,
  agent: Schema.String,
  path: Schema.Struct({
    cwd: Schema.String,
    root: Schema.String,
  }),
  summary: Schema.optional(Schema.Boolean),
  cost: Schema.Finite,
  tokens: Schema.Struct({
    total: Schema.optional(Schema.Finite),
    input: Schema.Finite,
    output: Schema.Finite,
    reasoning: Schema.Finite,
    cache: Schema.Struct({
      read: Schema.Finite,
      write: Schema.Finite,
    }),
  }),
  structured: Schema.optional(Schema.Any),
  variant: Schema.optional(Schema.String),
  finish: Schema.optional(Schema.String),
}).annotate({ identifier: "SessionV1.AssistantMessage" })
/** Assistant — documented for Open MAGO Kit API/type reference. */
export type Assistant = Omit<Types.DeepMutable<Schema.Schema.Type<typeof Assistant>>, "error"> & {
  error?: AssistantError
}

/** Info — documented for Open MAGO Kit API/type reference. */
export const Info = Schema.Union([User, Assistant]).annotate({ discriminator: "role", identifier: "SessionV1.Message" })
/** Info — documented for Open MAGO Kit API/type reference. */
export type Info = User | Assistant

const options = {
  durable: {
    aggregate: "sessionID",
    version: 1,
  },
} as const

const SessionSummary = Schema.Struct({
  additions: Schema.Finite,
  deletions: Schema.Finite,
  files: Schema.Finite,
  diffs: optional(Schema.Array(FileDiff.LegacyInfo)),
})

const SessionTokens = Schema.Struct({
  input: Schema.Finite,
  output: Schema.Finite,
  reasoning: Schema.Finite,
  cache: Schema.Struct({
    read: Schema.Finite,
    write: Schema.Finite,
  }),
})

const SessionShare = Schema.Struct({
  url: Schema.String,
})

const SessionRevert = Schema.Struct({
  messageID: MessageID,
  partID: optional(PartID),
  snapshot: optional(Schema.String),
  diff: optional(Schema.String),
})

const SessionModel = Schema.Struct({
  id: Model.ID,
  providerID: Provider.ID,
  variant: optional(Schema.String),
})

/** SessionInfo — documented for Open MAGO Kit API/type reference. */
export const SessionInfo = Schema.Struct({
  id: SessionID,
  slug: Schema.String,
  projectID: Project.ID,
  workspaceID: optional(WorkspaceID),
  directory: Schema.String,
  path: optional(Schema.String),
  parentID: optional(SessionID),
  summary: optional(SessionSummary),
  cost: optional(Schema.Finite),
  tokens: optional(SessionTokens),
  share: optional(SessionShare),
  title: optional(Schema.String),
  agent: optional(Schema.String),
  model: optional(SessionModel),
  version: Schema.String,
  metadata: optional(Schema.Record(Schema.String, Schema.Any)),
  time: Schema.Struct({
    created: NonNegativeInt,
    updated: NonNegativeInt,
    compacting: optional(NonNegativeInt),
    archived: optional(Schema.Finite),
  }),
  permission: optional(PermissionV1.Ruleset),
  revert: optional(SessionRevert),
}).annotate({ identifier: "SessionV1.Info" })
/** SessionInfo — documented for Open MAGO Kit API/type reference. */
export type SessionInfo = typeof SessionInfo.Type

const events = {
  Created: durable({
    type: "session.created",
    ...options,
    schema: {
      sessionID: SessionID,
      info: SessionInfo,
    },
  }),
  Updated: durable({
    type: "session.updated",
    ...options,
    schema: {
      sessionID: SessionID,
      info: SessionInfo,
    },
  }),
  Deleted: durable({
    type: "session.deleted",
    ...options,
    schema: {
      sessionID: SessionID,
      info: SessionInfo,
    },
  }),
  MessageUpdated: durable({
    type: "message.updated",
    ...options,
    schema: {
      sessionID: SessionID,
      info: Info,
    },
  }),
  MessageRemoved: durable({
    type: "message.removed",
    ...options,
    schema: {
      sessionID: SessionID,
      messageID: MessageID,
    },
  }),
  PartUpdated: durable({
    type: "message.part.updated",
    ...options,
    schema: {
      sessionID: SessionID,
      part: Part,
      time: Schema.Finite,
    },
  }),
  PartRemoved: durable({
    type: "message.part.removed",
    ...options,
    schema: {
      sessionID: SessionID,
      messageID: MessageID,
      partID: PartID,
    },
  }),
}

/** PartDelta — documented for Open MAGO Kit API/type reference. */
export const PartDelta = ephemeral({
  type: "message.part.delta",
  schema: {
    sessionID: SessionID,
    messageID: MessageID,
    partID: PartID,
    field: Schema.String,
    delta: Schema.String,
  },
})

/** Diff — documented for Open MAGO Kit API/type reference. */
export const Diff = ephemeral({
  type: "session.diff",
  schema: {
    sessionID: SessionID,
    diff: Schema.Array(FileDiff.LegacyInfo),
  },
})

/** Error — documented for Open MAGO Kit API/type reference. */
export const Error = ephemeral({
  type: "session.error",
  schema: {
    sessionID: Schema.optional(SessionID),
    error: Assistant.fields.error,
  },
})

/** Event — documented for Open MAGO Kit API/type reference. */
export const Event = {
  ...events,
  PartDelta,
  Diff,
  Error,
  Definitions: inventory(
    events.Created,
    events.Updated,
    events.Deleted,
    events.MessageUpdated,
    events.MessageRemoved,
    events.PartUpdated,
    events.PartRemoved,
    PartDelta,
    Diff,
    Error,
  ),
}
