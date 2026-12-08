/**
 * @file packages/schema/src/session-event.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

export * as SessionEvent from "./session-event.js"

import { Schema } from "effect"
import { optional } from "./schema.js"
import { Event } from "./event.js"
import { FinishReason } from "./llm.js"
import { Content } from "./tool.js"
import { Model } from "./model.js"
import { NonNegativeInt, PositiveInt, RelativePath } from "./schema.js"
import { SessionID } from "./session-id.js"
import { SessionMetadata } from "./session-metadata.js"
import { Location } from "./location.js"
import { SessionMessage } from "./session-message.js"
import { Revert } from "./session-revert.js"
import { Shell as ShellSchema } from "./shell.js"
import { SessionError } from "./session-error.js"
import { Instruction } from "./instruction.js"
import { InstructionEntry } from "./instruction-entry.js"
import { Agent } from "./agent.js"
import { Skill as SkillSchema } from "./skill.js"
import { Money } from "./money.js"
import { Snapshot } from "./snapshot.js"
import { TokenUsage } from "./token-usage.js"
import { SessionInbox } from "./session-inbox.js"
import { Project } from "./project.js"
import { SessionFork } from "./session-fork.js"
import { Permission } from "./permission.js"

const Base = {
  sessionID: SessionID,
}

const options = {
  durable: {
    aggregate: "sessionID",
    version: 1,
  },
} as const
/** Created — documented for Open MAGO Kit API/type reference. */
export const Created = Event.durable({
  type: "session.created",
  ...options,
  schema: {
    ...Base,
    projectID: Project.ID,
    location: Location.Ref,
    subpath: RelativePath.pipe(optional),
    parentID: SessionID.pipe(optional),
    slug: Schema.String,
    title: Schema.String.pipe(optional),
    agent: Agent.ID.pipe(optional),
    model: Model.Ref.pipe(optional),
    /** Host-supplied annotations resolved at creation, including any inherited from a parent. */
    metadata: SessionMetadata.pipe(optional),
    permissions: Permission.Ruleset.pipe(optional),
    version: Schema.String,
  },
})
/** Created — documented for Open MAGO Kit API/type reference. */
export type Created = typeof Created.Type

/** AgentSelected — documented for Open MAGO Kit API/type reference. */
export const AgentSelected = Event.durable({
  type: "session.agent.selected",
  ...options,
  schema: {
    ...Base,
    agent: Agent.ID,
    previous: Agent.ID.pipe(optional),
  },
})
/** AgentSelected — documented for Open MAGO Kit API/type reference. */
export type AgentSelected = typeof AgentSelected.Type

/** ModelSelected — documented for Open MAGO Kit API/type reference. */
export const ModelSelected = Event.durable({
  type: "session.model.selected",
  ...options,
  schema: {
    ...Base,
    model: Model.Ref,
    previous: Model.Ref.pipe(optional),
  },
})
/** ModelSelected — documented for Open MAGO Kit API/type reference. */
export type ModelSelected = typeof ModelSelected.Type

/** Moved — documented for Open MAGO Kit API/type reference. */
export const Moved = Event.durable({
  type: "session.moved",
  ...options,
  schema: {
    ...Base,
    ...SessionInbox.MovePayload.fields,
  },
})
/** Moved — documented for Open MAGO Kit API/type reference. */
export type Moved = typeof Moved.Type

/** Renamed — documented for Open MAGO Kit API/type reference. */
export const Renamed = Event.durable({
  type: "session.renamed",
  ...options,
  schema: {
    ...Base,
    title: Schema.String,
  },
})
/** Renamed — documented for Open MAGO Kit API/type reference. */
export type Renamed = typeof Renamed.Type

/** MetadataUpdated — documented for Open MAGO Kit API/type reference. */
export const MetadataUpdated = Event.durable({
  type: "session.metadata.updated",
  ...options,
  schema: {
    ...Base,
    metadata: SessionMetadata,
  },
})
/** MetadataUpdated — documented for Open MAGO Kit API/type reference. */
export type MetadataUpdated = typeof MetadataUpdated.Type

/** Permissions — documented for Open MAGO Kit API/type reference. */
export const Permissions = Event.durable({
  type: "session.permissions",
  ...options,
  schema: {
    ...Base,
    permissions: Permission.Ruleset,
  },
})
/** Permissions — documented for Open MAGO Kit API/type reference. */
export type Permissions = typeof Permissions.Type

/** Viewed — documented for Open MAGO Kit API/type reference. */
export const Viewed = Event.durable({
  type: "session.viewed",
  ...options,
  schema: {
    ...Base,
    /** Epoch-millisecond idle watermark the viewer observed; projection never marks a newer idle transition viewed. */
    idle: Schema.Finite,
  },
})
/** Viewed — documented for Open MAGO Kit API/type reference. */
export type Viewed = typeof Viewed.Type

/** Archived — documented for Open MAGO Kit API/type reference. */
export const Archived = Event.durable({
  type: "session.archived",
  ...options,
  schema: Base,
})
/** Archived — documented for Open MAGO Kit API/type reference. */
export type Archived = typeof Archived.Type

/** Unarchived — documented for Open MAGO Kit API/type reference. */
export const Unarchived = Event.durable({
  type: "session.unarchived",
  ...options,
  schema: Base,
})
/** Unarchived — documented for Open MAGO Kit API/type reference. */
export type Unarchived = typeof Unarchived.Type

// Replay-only: older releases allowed replacing completed assistant content.
/** MessageContentUpdated — documented for Open MAGO Kit API/type reference. */
export const MessageContentUpdated = Event.durable({
  type: "session.message.content.updated",
  ...options,
  schema: {
    ...Base,
    messageID: SessionMessage.ID,
    // Public events are framed directly, so timestamps must already be encoded.
    content: Schema.Array(SessionMessage.AssistantContentEncoded),
  },
})
/** MessageContentUpdated — documented for Open MAGO Kit API/type reference. */
export type MessageContentUpdated = typeof MessageContentUpdated.Type

/** UsageRecorded — documented for Open MAGO Kit API/type reference. */
export const UsageRecorded = Event.durable({
  type: "session.usage.recorded",
  ...options,
  schema: {
    ...Base,
    source: Schema.Literals(["title", "compaction", "generate"]),
    cost: Money.USD,
    tokens: TokenUsage.Info,
  },
})
/** UsageRecorded — documented for Open MAGO Kit API/type reference. */
export type UsageRecorded = typeof UsageRecorded.Type

/** UsageUpdated — documented for Open MAGO Kit API/type reference. */
export const UsageUpdated = Event.ephemeral({
  type: "session.usage.updated",
  schema: {
    ...Base,
    cost: Money.USD,
    tokens: TokenUsage.Info,
  },
})
/** UsageUpdated — documented for Open MAGO Kit API/type reference. */
export type UsageUpdated = typeof UsageUpdated.Type

/** Deleted — documented for Open MAGO Kit API/type reference. */
export const Deleted = Event.durable({
  type: "session.deleted",
  durable: {
    aggregate: "sessionID",
    version: 2,
  },
  schema: Base,
})
/** Deleted — documented for Open MAGO Kit API/type reference. */
export type Deleted = typeof Deleted.Type

/** Forked — documented for Open MAGO Kit API/type reference. */
export const Forked = Event.durable({
  type: "session.forked",
  durable: {
    aggregate: "sessionID",
    version: 2,
  },
  schema: {
    ...Base,
    parentID: SessionID,
    boundary: SessionFork.Boundary,
    instructions: Instruction.Values.pipe(optional),
    instructionEntries: InstructionEntry.Snapshot.pipe(optional),
  },
})
/** Forked — documented for Open MAGO Kit API/type reference. */
export type Forked = typeof Forked.Type

const InboxRef = {
  ...Base,
  inboxID: SessionMessage.ID,
}

/** InboxDelivered — documented for Open MAGO Kit API/type reference. */
export const InboxDelivered = Event.durable({
  type: "session.inbox.delivered",
  ...options,
  schema: InboxRef,
})
/** InboxDelivered — documented for Open MAGO Kit API/type reference. */
export type InboxDelivered = typeof InboxDelivered.Type

/** InboxEnqueued — documented for Open MAGO Kit API/type reference. */
export const InboxEnqueued = Event.durable({
  type: "session.inbox.enqueued",
  ...options,
  schema: {
    ...InboxRef,
    item: SessionInbox.Item,
  },
})
/** InboxEnqueued — documented for Open MAGO Kit API/type reference. */
export type InboxEnqueued = typeof InboxEnqueued.Type

/** InboxCancelled — documented for Open MAGO Kit API/type reference. */
export const InboxCancelled = Event.durable({
  type: "session.inbox.cancelled",
  ...options,
  schema: InboxRef,
})
/** InboxCancelled — documented for Open MAGO Kit API/type reference. */
export type InboxCancelled = typeof InboxCancelled.Type

/** InboxDeliveryChanged — documented for Open MAGO Kit API/type reference. */
export const InboxDeliveryChanged = Event.durable({
  type: "session.inbox.delivery.changed",
  ...options,
  schema: { ...InboxRef, delivery: SessionInbox.Delivery },
})
/** InboxDeliveryChanged — documented for Open MAGO Kit API/type reference. */
export type InboxDeliveryChanged = typeof InboxDeliveryChanged.Type

export namespace Execution {
  /** Started — documented for Open MAGO Kit API/type reference. */
  export const Started = Event.durable({ type: "session.execution.started", ...options, schema: Base })
  /** Started — documented for Open MAGO Kit API/type reference. */
  export type Started = typeof Started.Type

  /** Succeeded — documented for Open MAGO Kit API/type reference. */
  export const Succeeded = Event.durable({ type: "session.execution.succeeded", ...options, schema: Base })
  /** Succeeded — documented for Open MAGO Kit API/type reference. */
  export type Succeeded = typeof Succeeded.Type

  /** Failed — documented for Open MAGO Kit API/type reference. */
  export const Failed = Event.durable({
    type: "session.execution.failed",
    ...options,
    schema: { ...Base, error: SessionError.Error },
  })
  /** Failed — documented for Open MAGO Kit API/type reference. */
  export type Failed = typeof Failed.Type

  /** Interrupted — documented for Open MAGO Kit API/type reference. */
  export const Interrupted = Event.durable({
    type: "session.execution.interrupted",
    ...options,
    schema: { ...Base, reason: Schema.Literals(["user", "shutdown", "superseded", "inactivity"]) },
  })
  /** Interrupted — documented for Open MAGO Kit API/type reference. */
  export type Interrupted = typeof Interrupted.Type
}

/** InstructionsUpdated — documented for Open MAGO Kit API/type reference. */
export const InstructionsUpdated = Event.durable({
  type: "session.instructions.updated",
  durable: {
    aggregate: "sessionID",
    version: 2,
  },
  schema: {
    ...Base,
    delta: Instruction.Delta,
    /**
     * The rendered chronological update shown to the model, frozen at emit time.
     * Absent for the initial baseline observation and for deltas that render empty.
     */
    text: Schema.String.pipe(optional),
  },
})
/** InstructionsUpdated — documented for Open MAGO Kit API/type reference. */
export type InstructionsUpdated = typeof InstructionsUpdated.Type

/** Synthetic — documented for Open MAGO Kit API/type reference. */
export const Synthetic = Event.durable({
  type: "session.synthetic",
  ...options,
  schema: {
    ...Base,
    text: Schema.String,
    description: Schema.String.pipe(optional),
    metadata: Schema.Record(Schema.String, Schema.Unknown).pipe(optional),
  },
})
/** Synthetic — documented for Open MAGO Kit API/type reference. */
export type Synthetic = typeof Synthetic.Type

export namespace Skill {
  /** Activated — documented for Open MAGO Kit API/type reference. */
  export const Activated = Event.durable({
    type: "session.skill.activated",
    ...options,
    schema: {
      ...Base,
      id: SkillSchema.ID,
      name: SkillSchema.Name,
      text: Schema.String,
    },
  })
  /** Activated — documented for Open MAGO Kit API/type reference. */
  export type Activated = typeof Activated.Type
}

export namespace Shell {
  /** Started — documented for Open MAGO Kit API/type reference. */
  export const Started = Event.durable({
    type: "session.shell.started",
    ...options,
    schema: {
      ...Base,
      shell: ShellSchema.Info,
    },
  })
  /** Started — documented for Open MAGO Kit API/type reference. */
  export type Started = typeof Started.Type

  /** Ended — documented for Open MAGO Kit API/type reference. */
  export const Ended = Event.durable({
    type: "session.shell.ended",
    ...options,
    schema: {
      ...Base,
      shell: ShellSchema.Info,
      output: ShellSchema.Output,
    },
  })
  /** Ended — documented for Open MAGO Kit API/type reference. */
  export type Ended = typeof Ended.Type
}

export namespace Step {
  /** Started — documented for Open MAGO Kit API/type reference. */
  export const Started = Event.durable({
    type: "session.step.started",
    ...options,
    schema: {
      ...Base,
      assistantMessageID: SessionMessage.ID,
      agent: Agent.ID,
      model: Model.Ref,
      snapshot: Snapshot.ID.pipe(optional),
      /** Request dispatch time, before waiting for provider output. */
      started: NonNegativeInt,
    },
  })
  /** Started — documented for Open MAGO Kit API/type reference. */
  export type Started = typeof Started.Type

  /** Records when the provider streamed the first output token, before the rest of the response. */
  export const FirstToken = Event.durable({
    type: "session.step.first-token",
    ...options,
    schema: {
      ...Base,
      assistantMessageID: SessionMessage.ID,
    },
  })
  /** FirstToken — documented for Open MAGO Kit API/type reference. */
  export type FirstToken = typeof FirstToken.Type

  /** Records the provider response-body boundary independently of tool settlement. */
  export const Streamed = Event.durable({
    type: "session.step.streamed",
    ...options,
    schema: {
      ...Base,
      assistantMessageID: SessionMessage.ID,
    },
  })
  /** Streamed — documented for Open MAGO Kit API/type reference. */
  export type Streamed = typeof Streamed.Type

  /** Ended — documented for Open MAGO Kit API/type reference. */
  export const Ended = Event.durable({
    type: "session.step.ended",
    ...options,
    schema: {
      ...Base,
      assistantMessageID: SessionMessage.ID,
      finish: FinishReason,
      rawFinish: Schema.String.pipe(optional),
      native: SessionMessage.Native.pipe(optional),
      cost: Money.USD,
      tokens: TokenUsage.Info,
      snapshot: Snapshot.ID.pipe(optional),
      files: Schema.Array(RelativePath).pipe(optional),
    },
  })
  /** Ended — documented for Open MAGO Kit API/type reference. */
  export type Ended = typeof Ended.Type

  /** Failed — documented for Open MAGO Kit API/type reference. */
  export const Failed = Event.durable({
    type: "session.step.failed",
    ...options,
    schema: {
      ...Base,
      assistantMessageID: SessionMessage.ID,
      error: SessionError.Error,
      finish: Schema.Literals(["content-filter"]).pipe(optional),
      rawFinish: Schema.String.pipe(optional),
      native: SessionMessage.Native.pipe(optional),
      cost: Money.USD.pipe(optional),
      tokens: TokenUsage.Info.pipe(optional),
      snapshot: Snapshot.ID.pipe(optional),
      files: Schema.Array(RelativePath).pipe(optional),
    },
  })
  /** Failed — documented for Open MAGO Kit API/type reference. */
  export type Failed = typeof Failed.Type
}

export namespace Text {
  /** Started — documented for Open MAGO Kit API/type reference. */
  export const Started = Event.durable({
    type: "session.text.started",
    ...options,
    schema: {
      ...Base,
      assistantMessageID: SessionMessage.ID,
      ordinal: NonNegativeInt,
    },
  })
  /** Started — documented for Open MAGO Kit API/type reference. */
  export type Started = typeof Started.Type

  // Stream fragments are live-only; Text.Ended is the replayable full-value boundary.
  /** Delta — documented for Open MAGO Kit API/type reference. */
  export const Delta = Event.ephemeral({
    type: "session.text.delta",
    schema: {
      ...Base,
      assistantMessageID: SessionMessage.ID,
      ordinal: NonNegativeInt,
      delta: Schema.String,
    },
  })
  /** Delta — documented for Open MAGO Kit API/type reference. */
  export type Delta = typeof Delta.Type

  /** Ended — documented for Open MAGO Kit API/type reference. */
  export const Ended = Event.durable({
    type: "session.text.ended",
    ...options,
    schema: {
      ...Base,
      assistantMessageID: SessionMessage.ID,
      ordinal: NonNegativeInt,
      text: Schema.String,
      native: SessionMessage.Native.pipe(optional),
    },
  })
  /** Ended — documented for Open MAGO Kit API/type reference. */
  export type Ended = typeof Ended.Type
}

export namespace Reasoning {
  /** Started — documented for Open MAGO Kit API/type reference. */
  export const Started = Event.durable({
    type: "session.reasoning.started",
    ...options,
    schema: {
      ...Base,
      assistantMessageID: SessionMessage.ID,
      ordinal: NonNegativeInt,
      native: SessionMessage.Native.pipe(optional),
    },
  })
  /** Started — documented for Open MAGO Kit API/type reference. */
  export type Started = typeof Started.Type

  // Stream fragments are live-only; Reasoning.Ended is the replayable full-value boundary.
  /** Delta — documented for Open MAGO Kit API/type reference. */
  export const Delta = Event.ephemeral({
    type: "session.reasoning.delta",
    schema: {
      ...Base,
      assistantMessageID: SessionMessage.ID,
      ordinal: NonNegativeInt,
      delta: Schema.String,
    },
  })
  /** Delta — documented for Open MAGO Kit API/type reference. */
  export type Delta = typeof Delta.Type

  /** Ended — documented for Open MAGO Kit API/type reference. */
  export const Ended = Event.durable({
    type: "session.reasoning.ended",
    ...options,
    schema: {
      ...Base,
      assistantMessageID: SessionMessage.ID,
      ordinal: NonNegativeInt,
      text: Schema.String,
      native: SessionMessage.Native.pipe(optional),
    },
  })
  /** Ended — documented for Open MAGO Kit API/type reference. */
  export type Ended = typeof Ended.Type
}

export namespace Tool {
  const ToolBase = {
    ...Base,
    assistantMessageID: SessionMessage.ID,
    id: Schema.String,
  }

  export namespace Input {
    /** Started — documented for Open MAGO Kit API/type reference. */
    export const Started = Event.durable({
      type: "session.tool.input.started",
      ...options,
      schema: {
        ...ToolBase,
        name: Schema.String,
      },
    })
    /** Started — documented for Open MAGO Kit API/type reference. */
    export type Started = typeof Started.Type

    // Stream fragments are live-only; Input.Ended is the replayable raw-input boundary.
    /** Delta — documented for Open MAGO Kit API/type reference. */
    export const Delta = Event.ephemeral({
      type: "session.tool.input.delta",
      schema: {
        ...ToolBase,
        delta: Schema.String,
      },
    })
    /** Delta — documented for Open MAGO Kit API/type reference. */
    export type Delta = typeof Delta.Type

    /** Ended — documented for Open MAGO Kit API/type reference. */
    export const Ended = Event.durable({
      type: "session.tool.input.ended",
      ...options,
      schema: {
        ...ToolBase,
        text: Schema.String,
      },
    })
    /** Ended — documented for Open MAGO Kit API/type reference. */
    export type Ended = typeof Ended.Type
  }

  /** Called — documented for Open MAGO Kit API/type reference. */
  export const Called = Event.durable({
    type: "session.tool.called",
    ...options,
    schema: {
      ...ToolBase,
      input: Schema.Record(Schema.String, Schema.Unknown),
      executed: Schema.Boolean,
      native: SessionMessage.Native.pipe(optional),
    },
  })
  /** Called — documented for Open MAGO Kit API/type reference. */
  export type Called = typeof Called.Type

  /** Live replacement metadata for a running tool. */
  export const Progress = Event.ephemeral({
    type: "session.tool.progress",
    schema: {
      ...ToolBase,
      metadata: Schema.Record(Schema.String, Schema.Json),
    },
  })
  /** Progress — documented for Open MAGO Kit API/type reference. */
  export type Progress = typeof Progress.Type

  /** Canonical terminal success: one non-empty model representation plus optional UI metadata. */
  export const Success = Event.durable({
    type: "session.tool.success",
    durable: {
      aggregate: "sessionID",
      version: 2,
    },
    schema: {
      ...ToolBase,
      content: Schema.NonEmptyArray(Content),
      metadata: Schema.Record(Schema.String, Schema.Json).pipe(optional),
      executed: Schema.Boolean,
      native: SessionMessage.Native.pipe(optional),
    },
  })
  /** Success — documented for Open MAGO Kit API/type reference. */
  export type Success = typeof Success.Type

  /**
   * Canonical terminal failure: one error plus the final bounded snapshot of
   * partial progress. The event is self-contained; projection never reaches
   * into ephemeral progress history.
   */
  export const Failed = Event.durable({
    type: "session.tool.failed",
    durable: {
      aggregate: "sessionID",
      version: 2,
    },
    schema: {
      ...ToolBase,
      error: SessionError.Error,
      content: Schema.NonEmptyArray(Content).pipe(optional),
      metadata: Schema.Record(Schema.String, Schema.Json).pipe(optional),
      executed: Schema.Boolean,
      native: SessionMessage.Native.pipe(optional),
    },
  })
  /** Failed — documented for Open MAGO Kit API/type reference. */
  export type Failed = typeof Failed.Type
}

/** RetryScheduled — documented for Open MAGO Kit API/type reference. */
export const RetryScheduled = Event.durable({
  type: "session.retry.scheduled",
  ...options,
  schema: {
    ...Base,
    assistantMessageID: SessionMessage.ID,
    attempt: PositiveInt,
    at: NonNegativeInt,
    error: SessionError.Error,
  },
})
/** RetryScheduled — documented for Open MAGO Kit API/type reference. */
export type RetryScheduled = typeof RetryScheduled.Type

export namespace Compaction {
  /** Started — documented for Open MAGO Kit API/type reference. */
  export const Started = Event.durable({
    type: "session.compaction.started",
    ...options,
    schema: {
      ...Base,
      reason: Schema.Literals(["auto", "manual"]),
      inputID: SessionMessage.ID.pipe(optional),
    },
  })
  /** Started — documented for Open MAGO Kit API/type reference. */
  export type Started = typeof Started.Type

  /** Delta — documented for Open MAGO Kit API/type reference. */
  export const Delta = Event.ephemeral({
    type: "session.compaction.delta",
    schema: {
      ...Base,
      text: Schema.String,
    },
  })
  /** Delta — documented for Open MAGO Kit API/type reference. */
  export type Delta = typeof Delta.Type

  /** Ended — documented for Open MAGO Kit API/type reference. */
  export const Ended = Event.durable({
    type: "session.compaction.ended",
    ...options,
    schema: {
      ...Base,
      reason: Started.data.fields.reason,
      model: SessionMessage.CompactionCompleted.fields.model,
      native: SessionMessage.CompactionCompleted.fields.native,
      text: Schema.String,
      // Repeats the internal `session.usage.recorded` figures: that event never reaches clients, and it
      // stays the accounting source for session totals and stats.
      cost: SessionMessage.CompactionCompleted.fields.cost,
      tokens: SessionMessage.CompactionCompleted.fields.tokens,
    },
  })
  /** Ended — documented for Open MAGO Kit API/type reference. */
  export type Ended = typeof Ended.Type

  /** Failed — documented for Open MAGO Kit API/type reference. */
  export const Failed = Event.durable({
    type: "session.compaction.failed",
    ...options,
    schema: {
      ...Base,
      reason: Started.data.fields.reason,
      error: SessionError.Error,
      inputID: SessionMessage.ID.pipe(optional),
      cost: SessionMessage.CompactionFailed.fields.cost,
      tokens: SessionMessage.CompactionFailed.fields.tokens,
    },
  })
  /** Failed — documented for Open MAGO Kit API/type reference. */
  export type Failed = typeof Failed.Type
}

export namespace RevertEvent {
  /** Staged — documented for Open MAGO Kit API/type reference. */
  export const Staged = Event.durable({
    type: "session.revert.staged",
    ...options,
    schema: { ...Base, revert: Revert },
  })
  /** Cleared — documented for Open MAGO Kit API/type reference. */
  export const Cleared = Event.durable({ type: "session.revert.cleared", ...options, schema: Base })
  /** Committed — documented for Open MAGO Kit API/type reference. */
  export const Committed = Event.durable({
    type: "session.revert.committed",
    ...options,
    schema: { ...Base, to: SessionMessage.ID },
  })
}

/** Definitions — documented for Open MAGO Kit API/type reference. */
export const Definitions = Event.inventory(
  Created,
  AgentSelected,
  ModelSelected,
  Moved,
  Renamed,
  MetadataUpdated,
  Permissions,
  Viewed,
  Archived,
  Unarchived,
  UsageUpdated,
  Deleted,
  Forked,
  InboxDelivered,
  InboxEnqueued,
  InboxCancelled,
  InboxDeliveryChanged,
  Execution.Started,
  Execution.Succeeded,
  Execution.Failed,
  Execution.Interrupted,
  InstructionsUpdated,
  Synthetic,
  Skill.Activated,
  Shell.Started,
  Shell.Ended,
  Step.Started,
  Step.FirstToken,
  Step.Streamed,
  Step.Ended,
  Step.Failed,
  Text.Started,
  Text.Delta,
  Text.Ended,
  Reasoning.Started,
  Reasoning.Delta,
  Reasoning.Ended,
  Tool.Input.Started,
  Tool.Input.Delta,
  Tool.Input.Ended,
  Tool.Called,
  Tool.Progress,
  Tool.Success,
  Tool.Failed,
  RetryScheduled,
  Compaction.Started,
  Compaction.Delta,
  Compaction.Ended,
  Compaction.Failed,
  RevertEvent.Staged,
  RevertEvent.Cleared,
  RevertEvent.Committed,
)

// Internal and replay-only events are excluded from the public manifest.
/** DurableDefinitions — documented for Open MAGO Kit API/type reference. */
export const DurableDefinitions = Event.inventory(
  ...Definitions.filter((definition) => definition.durability === "durable"),
  UsageRecorded,
  MessageContentUpdated,
)
/** EphemeralDefinitions — documented for Open MAGO Kit API/type reference. */
export const EphemeralDefinitions = Event.inventory(
  ...Definitions.filter((definition) => definition.durability === "ephemeral"),
)

/** Durable — documented for Open MAGO Kit API/type reference. */
export const Durable = Schema.Union(DurableDefinitions, { mode: "oneOf" })
  .annotate({ identifier: "Session.Event.Durable" })
  .pipe(Schema.toTaggedUnion("type"))
/** DurableEvent — documented for Open MAGO Kit API/type reference. */
export type DurableEvent = typeof Durable.Type

/** All — documented for Open MAGO Kit API/type reference. */
export const All = Schema.Union([Durable, ...EphemeralDefinitions], { mode: "oneOf" }).pipe(
  Schema.toTaggedUnion("type"),
)
/** Event — documented for Open MAGO Kit API/type reference. */
export type Event = typeof All.Type
/** Type — documented for Open MAGO Kit API/type reference. */
export type Type = Event["type"]
