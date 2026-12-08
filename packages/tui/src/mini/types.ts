/**
 * @file packages/tui/src/mini/types.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

// Shared type vocabulary for the direct interactive mode (`opencode mini`).
//
// Direct mode uses a split-footer terminal layout: immutable scrollback for the
// session transcript, and a mutable footer for prompt input, status, and
// permission/form UI. Every module in run/* shares these types to stay
// aligned on that two-lane model.
//
// Data flow through the system:
//
//   V2 events / demo actions → StreamCommit[] + FooterEvent[]
//     → stream.ts bridges to footer API
//       → footer.ts queues commits and patches the footer view
//         → OpenTUI split-footer renderer writes to terminal
import type {
  FormAnswer,
  FormInfo,
  OpenCodeClient,
  LocationGetOutput,
  LocationRef,
  PermissionRequest,
  ReferenceListOutput,
  SessionMessageAssistantTool,
} from "@opencode/client/promise"
import type { Config } from "../config"
import type { Todo } from "../util/todo"
import type { CliRenderer } from "@opentui/core"
import type { SessionInbox } from "@opencode/schema/session-inbox"

/** RunFilePart — documented for Open MAGO Kit API/type reference. */
export type RunFilePart = {
  type: "file"
  url: string
  filename: string
  mime: string
}

type PromptModel = { providerID: string; modelID: string }

/** RunPromptPart — documented for Open MAGO Kit API/type reference. */
export type RunPromptPart =
  | {
      type: "file"
      url: string
      filename?: string
      mime?: string
      description?: string
      source?: {
        type: string
        text: { start: number; end: number; value: string }
        [key: string]: unknown
      }
    }
  | { type: "agent"; name: string; source?: { start: number; end: number; value: string } }
  | { type: "skill"; id: string; source?: { start: number; end: number; value: string } }

/** RunCommand — documented for Open MAGO Kit API/type reference. */
export type RunCommand = {
  name: string
  description?: string
  source?: string
}

type RunProviderModel = {
  name?: string
  cost?: {
    input: number
  }
  limit?: {
    context: number
  }
  status?: string
  variants?: Record<string, unknown>
}

/** RunProvider — documented for Open MAGO Kit API/type reference. */
export type RunProvider = {
  id: string
  name: string
  models: Record<string, RunProviderModel>
}

/** RunDelivery — documented for Open MAGO Kit API/type reference. */
export type RunDelivery = SessionInbox.Delivery

/** RunPrompt — documented for Open MAGO Kit API/type reference. */
export type RunPrompt = {
  messageID?: string
  text: string
  parts: RunPromptPart[]
  delivery?: RunDelivery
  mode?: "shell"
  command?: {
    name: string
    arguments: string
    source?: string
  }
}

/** FooterQueuedPrompt — documented for Open MAGO Kit API/type reference. */
export type FooterQueuedPrompt = {
  messageID: string
  prompt: RunPrompt
  delivery: RunDelivery
  skills?: ReadonlyArray<{ id: string; name: string }>
}

/** QueuedPromptAction — documented for Open MAGO Kit API/type reference. */
export type QueuedPromptAction = "steer" | "queue" | "cancel"

/** RunAgent — documented for Open MAGO Kit API/type reference. */
export type RunAgent = {
  id: string
  name: string
  description?: string
  color?: string
  mode: "subagent" | "primary" | "all"
  hidden: boolean
}

/** RunReference — documented for Open MAGO Kit API/type reference. */
export type RunReference = ReferenceListOutput["data"][number]

/** RunInput — documented for Open MAGO Kit API/type reference. */
export type RunInput = {
  sdk: OpenCodeClient
  location: LocationGetOutput
  agent: string | undefined
  model: PromptModel | undefined
  variant: string | undefined
  files: RunFilePart[]
  demo?: boolean
}

/** MiniHost — documented for Open MAGO Kit API/type reference. */
export type MiniHost = {
  version: string
  terminal: {
    stdin: NodeJS.ReadStream
  }
  platform: NodeJS.Platform
  stdout: {
    write(value: string): void
  }
  files: {
    readText(url: string): Promise<string>
  }
  editor: {
    open(input: {
      value: string
      cwd: string
      renderer: CliRenderer
      stdin: NodeJS.ReadStream
    }): Promise<string | undefined>
  }
  paths: {
    home: string
  }
  signals: {
    sigint: {
      subscribe(listener: () => void): () => void
    }
    sigusr2: {
      subscribe(listener: () => void): () => void
    }
  }
  startup: {
    showTiming: boolean
    now(): number
  }
  diagnostics: {
    trace?: {
      write(type: string, data?: unknown): void
    }
  }
  preferences: {
    resolveVariant(model: RunInput["model"]): Promise<string | undefined>
    saveVariant(model: RunInput["model"], variant: string | undefined): Promise<void>
  }
}

// The semantic role of a scrollback entry. Maps 1:1 to theme colors.
/** EntryKind — documented for Open MAGO Kit API/type reference. */
export type EntryKind = "system" | "user" | "assistant" | "reasoning" | "tool" | "error"

// Whether the assistant is actively processing a turn.
type FooterPhase = "idle" | "running"

// Full snapshot of footer status bar state. Every update replaces the whole
// object in the SolidJS signal so the view re-renders atomically.
/** FooterState — documented for Open MAGO Kit API/type reference. */
export type FooterState = {
  phase: FooterPhase
  status: string
  notice: string
  model: string
  usage: { tokens: number; percent?: number; cost?: number } | undefined
  first: boolean
  interrupt: number
  exit: number
}

// A partial update to FooterState. The footer merges this onto the current state.
/** FooterPatch — documented for Open MAGO Kit API/type reference. */
export type FooterPatch = Partial<FooterState>

/** TurnSummary — documented for Open MAGO Kit API/type reference. */
export type TurnSummary = {
  agent: string
  model: string
  duration: string
}

/** ScrollbackOptions — documented for Open MAGO Kit API/type reference. */
export type ScrollbackOptions = {
  suppressBackgrounds?: boolean
  shellOutput?: boolean
  mono?: boolean
  // The session.markdown setting; defaults to rendered.
  markdown?: "source" | "rendered"
}

type ToolCodeSnapshot = {
  kind: "code"
  title: string
  content: string
  file?: string
}

type ToolDiffSnapshot = {
  kind: "diff"
  items: Array<{
    title: string
    diff: string
    file?: string
    deletions?: number
  }>
}

type ToolTaskSnapshot = {
  kind: "task"
  title: string
  rows: string[]
  tail: string
}

type ToolTodoSnapshot = {
  kind: "todo"
  items: Todo[]
}

type ToolQuestionSnapshot = {
  kind: "question"
  items: Array<{
    question: string
    answer: string
  }>
  tail: string
}

/** ToolSnapshot — documented for Open MAGO Kit API/type reference. */
export type ToolSnapshot =
  | ToolCodeSnapshot
  | ToolDiffSnapshot
  | ToolTaskSnapshot
  | ToolTodoSnapshot
  | ToolQuestionSnapshot

type MiniToolState =
  | {
      status: "completed"
      input: Record<string, unknown>
      output: string
      title?: string
      metadata?: Record<string, unknown>
      time: { start: number; end: number }
    }
  | {
      status: "error"
      input: Record<string, unknown>
      error: string
      metadata?: Record<string, unknown>
      time: { start: number; end: number }
    }

// Retained only for the noninteractive run JSON/V1 compatibility boundary.
// Interactive Mini commits carry SessionMessageAssistantTool directly.
/** MiniToolPart — documented for Open MAGO Kit API/type reference. */
export type MiniToolPart = {
  partID: string
  sessionID: string
  messageID: string
  type?: "tool"
  id: string
  tool: string
  state: MiniToolState
}

/** MiniPermissionRequest — documented for Open MAGO Kit API/type reference. */
export type MiniPermissionRequest = PermissionRequest & {
  tool?: SessionMessageAssistantTool
}

/** MiniFormRequest — documented for Open MAGO Kit API/type reference. */
export type MiniFormRequest = FormInfo & {
  location?: LocationRef
}

/** EntryLayout — documented for Open MAGO Kit API/type reference. */
export type EntryLayout = "inline" | "block"

/** RunEntryBody — documented for Open MAGO Kit API/type reference. */
export type RunEntryBody =
  | { type: "none" }
  | { type: "text"; content: string }
  | { type: "code"; content: string; filetype?: string }
  | { type: "markdown"; content: string }
  | { type: "structured"; snapshot: ToolSnapshot }

// Which interactive surface the footer is showing. Only one view is active at
// a time. The transport drives transitions: when a permission arrives the view
// switches to "permission", and when the permission resolves it falls back to
// "prompt".
/** FooterView — documented for Open MAGO Kit API/type reference. */
export type FooterView =
  | { type: "prompt" }
  | { type: "permission"; request: MiniPermissionRequest }
  | { type: "form"; request: MiniFormRequest }

/** FooterPromptRoute — documented for Open MAGO Kit API/type reference. */
export type FooterPromptRoute =
  | { type: "composer" }
  | { type: "queued-menu" }
  | { type: "subagent-menu" }
  | { type: "subagent"; sessionID: string }
  | { type: "command" }
  | { type: "agent" }
  | { type: "model" }
  | { type: "variant" }
  | { type: "settings" }

/** FooterSubagentTab — documented for Open MAGO Kit API/type reference. */
export type FooterSubagentTab = {
  sessionID: string
  label: string
  description: string
  status: "running" | "completed" | "cancelled" | "error"
  title?: string
}

/** FooterSubagentDetail — documented for Open MAGO Kit API/type reference. */
export type FooterSubagentDetail = {
  commits: StreamCommit[]
}

/** FooterSubagentState — documented for Open MAGO Kit API/type reference. */
export type FooterSubagentState = {
  tabs: FooterSubagentTab[]
  details: Record<string, FooterSubagentDetail>
  permissions: MiniPermissionRequest[]
  forms: MiniFormRequest[]
}

// Typed messages sent to RunFooter.event(). The prompt queue and stream
// transport both emit these to update footer state without reaching into
// internal signals directly.
/** FooterEvent — documented for Open MAGO Kit API/type reference. */
export type FooterEvent =
  | {
      type: "history"
      history: RunPrompt[]
    }
  | {
      type: "agent"
      agent: string | undefined
    }
  | {
      type: "catalog"
      agents: RunAgent[]
      references: RunReference[]
      commands?: RunCommand[]
    }
  | {
      type: "models"
      providers: RunProvider[]
    }
  | {
      type: "variants"
      variants: string[]
      current: string | undefined
    }
  | {
      type: "queued.prompts"
      prompts: FooterQueuedPrompt[]
    }
  | {
      type: "first"
      first: boolean
    }
  | {
      type: "model"
      model: string
      selection: NonNullable<RunInput["model"]>
    }
  | { type: "turn.send" }
  | { type: "turn.idle" }
  | {
      type: "turn.duration"
      duration: string
    }
  | {
      type: "stream.patch"
      patch: FooterPatch
    }
  | {
      type: "stream.view"
      view: FooterView
    }
  | {
      type: "stream.subagent"
      state: FooterSubagentState
    }

/** PermissionReply — documented for Open MAGO Kit API/type reference. */
export type PermissionReply = Parameters<OpenCodeClient["permission"]["reply"]>[0]

/** FormReply — documented for Open MAGO Kit API/type reference. */
export type FormReply = {
  sessionID: string
  formID: string
  answer: FormAnswer
  location?: LocationRef
}

/** FormCancel — documented for Open MAGO Kit API/type reference. */
export type FormCancel = {
  sessionID: string
  formID: string
  location?: LocationRef
}

/** RunTuiConfig — documented for Open MAGO Kit API/type reference. */
export type RunTuiConfig = Pick<
  Config.Resolved,
  "keybinds" | "leader" | "theme" | "mini" | "prompt" | "session" | "cursor" | "animations"
>

/** MiniSettings — documented for Open MAGO Kit API/type reference. */
export type MiniSettings = {
  thinking: "show" | "hide"
  tools: "show" | "hide"
  shell_output: "show" | "hide"
  turn_summary: "show" | "hide"
  footer: "show" | "hide"
  splash: "show" | "hide"
  work_spinner: Config.MiniWorkSpinner
  mono: boolean
}

/** MiniVerbosity — documented for Open MAGO Kit API/type reference. */
export type MiniVerbosity = "quiet" | "default" | "everything"

/** MiniSettingChange — documented for Open MAGO Kit API/type reference. */
export type MiniSettingChange =
  | {
      [Key in keyof MiniSettings]: { key: Key; value: MiniSettings[Key] }
    }[keyof MiniSettings]
  | { key: "verbosity"; value: MiniVerbosity }

// Lifecycle phase of a scrollback entry. "start" opens the entry, "progress"
// appends content (coalesced in the footer queue), "final" closes it.
type StreamPhase = "start" | "progress" | "final"

type StreamSource = "assistant" | "reasoning" | "tool" | "system"

type StreamToolState = "running" | "completed" | "error"

// A single append-only commit to scrollback. The transport produces these from
// V2 events, and RunFooter.append() queues them for the next
// microtask flush. Once flushed, they become immutable terminal scrollback
// rows -- they cannot be rewritten.
/** StreamCommit — documented for Open MAGO Kit API/type reference. */
export type StreamCommit = {
  kind: EntryKind
  text: string
  image?: string
  phase: StreamPhase
  source: StreamSource
  compaction?: true
  summary?: TurnSummary
  messageID?: string
  partID?: string
  tool?: string
  directory?: string
  part?: SessionMessageAssistantTool
  interrupted?: boolean
  toolState?: StreamToolState
  toolError?: string
  shell?: {
    command: string
  }
}

/** LocalReplayRow — documented for Open MAGO Kit API/type reference. */
export type LocalReplayRow = {
  commit: StreamCommit
}

// The public contract between the stream transport / prompt queue and
// the footer. RunFooter implements this. The transport and queue never
// touch the renderer directly -- they go through this interface.
/** FooterApi — documented for Open MAGO Kit API/type reference. */
export type FooterApi = {
  readonly isClosed: boolean
  onPrompt(fn: (input: RunPrompt) => void): () => void
  onClose(fn: () => void): () => void
  event(next: FooterEvent): void
  append(commit: StreamCommit): void
  idle(): Promise<void>
  close(): void
  destroy(): void
}
