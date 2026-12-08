/**
 * @file packages/client/src/promise/generated/types.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

export type JsonValue = null | boolean | number | string | Array<JsonValue> | { [key: string]: JsonValue }

/** ServerInfo — documented for Open MAGO Kit API/type reference. */
export type ServerInfo = {
  version: string
  pid: number
  hostname?: string | undefined
  urls: Array<string>
  paths: { tmp: string }
  capabilities?: { persistentPty?: boolean | undefined } | undefined
}

/** PairingCode — documented for Open MAGO Kit API/type reference. */
export type PairingCode = { code: string; expires_in: number }

/** PairingSession — documented for Open MAGO Kit API/type reference. */
export type PairingSession = { token: string }

/** AbsolutePath — documented for Open MAGO Kit API/type reference. */
export type AbsolutePath = string

/** ProjectID — documented for Open MAGO Kit API/type reference. */
export type ProjectID = string

/** AgentID — documented for Open MAGO Kit API/type reference. */
export type AgentID = string

/** ProviderID — documented for Open MAGO Kit API/type reference. */
export type ProviderID = string

/** ProviderCompaction — documented for Open MAGO Kit API/type reference. */
export type ProviderCompaction = { type: "summary" } | { type: "native" }

/** ProviderCacheTTL — documented for Open MAGO Kit API/type reference. */
export type ProviderCacheTTL = `${number}${"ms" | "s" | "m" | "h" | "d"}`

/** ProviderCacheWarming — documented for Open MAGO Kit API/type reference. */
export type ProviderCacheWarming = boolean | { interval?: "auto" | (string & {}); duration?: string }

/** ProviderTransport — documented for Open MAGO Kit API/type reference. */
export type ProviderTransport = "http" | "websocket"

/** ProviderEncoding — documented for Open MAGO Kit API/type reference. */
export type ProviderEncoding = "zstd" | "gzip" | "none"

/** ProviderTls — documented for Open MAGO Kit API/type reference. */
export type ProviderTls = { cert: string; key: string; passphrase?: string }

/** AgentColor — documented for Open MAGO Kit API/type reference. */
export type AgentColor = string

/** PermissionEffect — documented for Open MAGO Kit API/type reference. */
export type PermissionEffect = "allow" | "deny" | "ask"

/** PluginID — documented for Open MAGO Kit API/type reference. */
export type PluginID = string

/** PluginSource — documented for Open MAGO Kit API/type reference. */
export type PluginSource =
  | { type: "builtin" }
  | { type: "package"; target: string; version?: string; outdated?: true; updating?: true }
  | { type: "local"; path: string }
  | { type: "sdk" }

/** PluginFeatures — documented for Open MAGO Kit API/type reference. */
export type PluginFeatures = { server?: true; tui?: true; rpc?: true; gui?: true }

/** PluginState — documented for Open MAGO Kit API/type reference. */
export type PluginState = { status: "active" } | { status: "failed"; error: string; ref?: string }

/** PluginGuiBundle — documented for Open MAGO Kit API/type reference. */
export type PluginGuiBundle = { code: string; revision: string; options: { [x: string]: JsonValue } }

/** SessionID — documented for Open MAGO Kit API/type reference. */
export type SessionID = string

/** SessionMessageID — documented for Open MAGO Kit API/type reference. */
export type SessionMessageID = string

/** MoneyUSD — documented for Open MAGO Kit API/type reference. */
export type MoneyUSD = number

/** TokenUsageInfo — documented for Open MAGO Kit API/type reference. */
export type TokenUsageInfo = {
  input: number
  output: number
  reasoning: number
  cache: { read: number; write: number }
}

/** RelativePath — documented for Open MAGO Kit API/type reference. */
export type RelativePath = string

/** SessionMetadata — documented for Open MAGO Kit API/type reference. */
export type SessionMetadata = { [x: string]: JsonValue }

/** SnapshotID — documented for Open MAGO Kit API/type reference. */
export type SnapshotID = string

/** FileDiffInfo — documented for Open MAGO Kit API/type reference. */
export type FileDiffInfo = {
  file: string
  patch: string
  additions: number
  deletions: number
  status: "added" | "deleted" | "modified"
  more?: true
}

/** SessionsCursor — documented for Open MAGO Kit API/type reference. */
export type SessionsCursor = string

/** SessionActive — documented for Open MAGO Kit API/type reference. */
export type SessionActive = { type: "running" }

/** PromptBase64 — documented for Open MAGO Kit API/type reference. */
export type PromptBase64 = string

/** PromptFileSource — documented for Open MAGO Kit API/type reference. */
export type PromptFileSource = { type: "inline" } | { type: "uri"; uri: string }

/** PromptMention — documented for Open MAGO Kit API/type reference. */
export type PromptMention = { start: number; end: number; text: string }

/** SkillID — documented for Open MAGO Kit API/type reference. */
export type SkillID = string

/** SkillName — documented for Open MAGO Kit API/type reference. */
export type SkillName = string

/** SessionInboxDelivery — documented for Open MAGO Kit API/type reference. */
export type SessionInboxDelivery = "steer" | "queue"

/** SessionInboxSyntheticPayload — documented for Open MAGO Kit API/type reference. */
export type SessionInboxSyntheticPayload = { text: string; description?: string; metadata?: { [x: string]: JsonValue } }

/** SessionInboxCompactionPayload — documented for Open MAGO Kit API/type reference. */
export type SessionInboxCompactionPayload = {}

/** ShellID — documented for Open MAGO Kit API/type reference. */
export type ShellID = string

/** SessionMessageNative — documented for Open MAGO Kit API/type reference. */
export type SessionMessageNative = { [x: string]: JsonValue }

/** SessionMessageToolStateStreaming — documented for Open MAGO Kit API/type reference. */
export type SessionMessageToolStateStreaming = { status: "streaming"; input: string }

/** SessionMessageToolStateRunning — documented for Open MAGO Kit API/type reference. */
export type SessionMessageToolStateRunning = {
  status: "running"
  input: { [x: string]: JsonValue }
  metadata: { [x: string]: JsonValue }
}

/** ToolTextContent — documented for Open MAGO Kit API/type reference. */
export type ToolTextContent = { type: "text"; text: string }

/** ToolFileContent — documented for Open MAGO Kit API/type reference. */
export type ToolFileContent = { type: "file"; uri: string; mime: string; name?: string | null }

/** SessionStructuredError — documented for Open MAGO Kit API/type reference. */
export type SessionStructuredError = {
  type: string
  message: string
  status?: number
  response?: { body: string }
  retryAfterMs?: number
}

/** SessionInterruptResponse — documented for Open MAGO Kit API/type reference. */
export type SessionInterruptResponse = { interrupted: boolean }

/** FormID — documented for Open MAGO Kit API/type reference. */
export type FormID = string

/** FormMetadata — documented for Open MAGO Kit API/type reference. */
export type FormMetadata = { [x: string]: JsonValue }

/** FormWhen — documented for Open MAGO Kit API/type reference. */
export type FormWhen = {
  key: string
  op: "eq" | "neq"
  value: string | number | "Infinity" | "-Infinity" | "NaN" | boolean
}

/** FormOption — documented for Open MAGO Kit API/type reference. */
export type FormOption = { value: string; label: string; description?: string }

/** FormExternalField — documented for Open MAGO Kit API/type reference. */
export type FormExternalField = { key: string; type: "external"; url: string; title?: string; description?: string }

/** FormValue — documented for Open MAGO Kit API/type reference. */
export type FormValue = string | number | "Infinity" | "-Infinity" | "NaN" | boolean | Array<string>

/** SessionStatsToolTotals — documented for Open MAGO Kit API/type reference. */
export type SessionStatsToolTotals = { calls: number; succeeded: number; failed: number; unfinished: number }

/** SessionStatsToolUsage — documented for Open MAGO Kit API/type reference. */
export type SessionStatsToolUsage = {
  name: string
  calls: number
  succeeded: number
  failed: number
  unfinished: number
  durationP50?: number
}

/** SessionStatsActivity — documented for Open MAGO Kit API/type reference. */
export type SessionStatsActivity = { date: string; steps: number }

/** InstructionEntryKey — documented for Open MAGO Kit API/type reference. */
export type InstructionEntryKey = string

/** EventID — documented for Open MAGO Kit API/type reference. */
export type EventID = string

/** EventSeq — documented for Open MAGO Kit API/type reference. */
export type EventSeq = number

/** WorkspaceID — documented for Open MAGO Kit API/type reference. */
export type WorkspaceID = string

/** InstructionKey — documented for Open MAGO Kit API/type reference. */
export type InstructionKey = string

/** InstructionHash — documented for Open MAGO Kit API/type reference. */
export type InstructionHash = string

/** SessionInboxSyntheticPayload1 — documented for Open MAGO Kit API/type reference. */
export type SessionInboxSyntheticPayload1 = { text: string; description?: string; metadata?: { [x: string]: any } }

/** SessionMessageNative1 — documented for Open MAGO Kit API/type reference. */
export type SessionMessageNative1 = { [x: string]: any }

/** ToolFileContent1 — documented for Open MAGO Kit API/type reference. */
export type ToolFileContent1 = { type: "file"; uri: string; mime: string; name?: string | undefined }

/** SessionMessageToolStateRunning1 — documented for Open MAGO Kit API/type reference. */
export type SessionMessageToolStateRunning1 = {
  status: "running"
  input: { [x: string]: any }
  metadata: { [x: string]: JsonValue }
}

/** ModelType — documented for Open MAGO Kit API/type reference. */
export type ModelType =
  | "chat"
  | "decision"
  | "image"
  | "video"
  | "realtime"
  | "embedding"
  | "transcription"
  | (string & {})

/** ModelReasoningField — documented for Open MAGO Kit API/type reference. */
export type ModelReasoningField = "reasoning" | "reasoning_content" | "reasoning_text" | (string & {})

/** ModelMaxTokensField — documented for Open MAGO Kit API/type reference. */
export type ModelMaxTokensField = "max_completion_tokens" | "max_tokens"

/** ModelCacheFormat — documented for Open MAGO Kit API/type reference. */
export type ModelCacheFormat = "anthropic" | "alibaba"

/** ModelMediaInput — documented for Open MAGO Kit API/type reference. */
export type ModelMediaInput = "assets" | "state" | "root"

/** ToolFreeformFormat — documented for Open MAGO Kit API/type reference. */
export type ToolFreeformFormat = "text" | "regex" | "lark"

/** ModelSpeed — documented for Open MAGO Kit API/type reference. */
export type ModelSpeed = { base: string; id: string; faster: boolean }

/** MoneyUSDPerMillionTokens — documented for Open MAGO Kit API/type reference. */
export type MoneyUSDPerMillionTokens = number

/** GenerateTextResponse — documented for Open MAGO Kit API/type reference. */
export type GenerateTextResponse = { data: { text: string } }

/** GenerateUsage — documented for Open MAGO Kit API/type reference. */
export type GenerateUsage = { input?: number; output?: number }

/** GenerateNative — documented for Open MAGO Kit API/type reference. */
export type GenerateNative = { [x: string]: JsonValue }

/** GenerateVideoID — documented for Open MAGO Kit API/type reference. */
export type GenerateVideoID = string

/** BlobID — documented for Open MAGO Kit API/type reference. */
export type BlobID = string

/** GenerateVideoErrorReason — documented for Open MAGO Kit API/type reference. */
export type GenerateVideoErrorReason = "failed" | "cancelled" | "expired" | "unknown"

/** GeneratePredicateAnswer — documented for Open MAGO Kit API/type reference. */
export type GeneratePredicateAnswer = { type: "predicate"; name: string; probability: number }

/** GenerateChoiceValue — documented for Open MAGO Kit API/type reference. */
export type GenerateChoiceValue = string | boolean

/** GenerateScoreAnswer — documented for Open MAGO Kit API/type reference. */
export type GenerateScoreAnswer = {
  type: "score"
  name: string
  score: number
  probabilities: Array<{ value: number; label: string; probability: number }>
  confidence: number
}

/** GenerateErrorAnswer — documented for Open MAGO Kit API/type reference. */
export type GenerateErrorAnswer = { type: "error"; name: string; reason: string; message?: string }

/** VoiceTransportType — documented for Open MAGO Kit API/type reference. */
export type VoiceTransportType = "webrtc" | "websocket"

/** VoiceWebRTCTransport — documented for Open MAGO Kit API/type reference. */
export type VoiceWebRTCTransport = { type: "webrtc"; sdp: string }

/** VoiceWebSocketTransport — documented for Open MAGO Kit API/type reference. */
export type VoiceWebSocketTransport = { type: "websocket"; url: string; token: string; expiresAt: number }

/** IntegrationID — documented for Open MAGO Kit API/type reference. */
export type IntegrationID = string

/** IntegrationMethodID — documented for Open MAGO Kit API/type reference. */
export type IntegrationMethodID = string

/** IntegrationEnvMethod — documented for Open MAGO Kit API/type reference. */
export type IntegrationEnvMethod = { type: "env"; names: Array<string> }

/** CredentialID — documented for Open MAGO Kit API/type reference. */
export type CredentialID = string

/** ConnectionStatus — documented for Open MAGO Kit API/type reference. */
export type ConnectionStatus = { status: "needs_auth"; message: string; url?: string }

/** IntegrationAttemptID — documented for Open MAGO Kit API/type reference. */
export type IntegrationAttemptID = string

/** IntegrationAttemptStatus — documented for Open MAGO Kit API/type reference. */
export type IntegrationAttemptStatus =
  | { status: "pending"; time: { created: number; expires: number } }
  | { status: "complete"; time: { created: number; expires: number } }
  | { status: "failed"; message: string; time: { created: number; expires: number } }
  | { status: "expired"; time: { created: number; expires: number } }

/** IntegrationCommandAttemptStatus — documented for Open MAGO Kit API/type reference. */
export type IntegrationCommandAttemptStatus =
  | {
      status: "pending"
      message?: string
      time: { created: number | "Infinity" | "-Infinity" | "NaN"; expires: number | "Infinity" | "-Infinity" | "NaN" }
    }
  | {
      status: "complete"
      time: { created: number | "Infinity" | "-Infinity" | "NaN"; expires: number | "Infinity" | "-Infinity" | "NaN" }
    }
  | {
      status: "failed"
      message: string
      time: { created: number | "Infinity" | "-Infinity" | "NaN"; expires: number | "Infinity" | "-Infinity" | "NaN" }
    }
  | {
      status: "expired"
      time: { created: number | "Infinity" | "-Infinity" | "NaN"; expires: number | "Infinity" | "-Infinity" | "NaN" }
    }

/** McpStatusConnected — documented for Open MAGO Kit API/type reference. */
export type McpStatusConnected = { status: "connected" }

/** McpStatusPending — documented for Open MAGO Kit API/type reference. */
export type McpStatusPending = { status: "pending" }

/** McpStatusDisabled — documented for Open MAGO Kit API/type reference. */
export type McpStatusDisabled = { status: "disabled" }

/** McpStatusFailed — documented for Open MAGO Kit API/type reference. */
export type McpStatusFailed = { status: "failed"; error: string }

/** McpStatusNeedsAuth — documented for Open MAGO Kit API/type reference. */
export type McpStatusNeedsAuth = { status: "needs_auth"; error: string }

/** McpResource — documented for Open MAGO Kit API/type reference. */
export type McpResource = { server: string; name: string; uri: string; description?: string; mimeType?: string }

/** McpResourceTemplate — documented for Open MAGO Kit API/type reference. */
export type McpResourceTemplate = {
  server: string
  name: string
  uriTemplate: string
  description?: string
  mimeType?: string
}

/** PtyTicketConnectToken — documented for Open MAGO Kit API/type reference. */
export type PtyTicketConnectToken = { ticket: string; expires_in: number }

/** CredentialKey — documented for Open MAGO Kit API/type reference. */
export type CredentialKey = { type: "key"; key: string; metadata?: { [x: string]: JsonValue } }

/** ProjectVcs — documented for Open MAGO Kit API/type reference. */
export type ProjectVcs = string

/** ProjectIcon — documented for Open MAGO Kit API/type reference. */
export type ProjectIcon = { url?: string; override?: string; color?: string }

/** ProjectCommands — documented for Open MAGO Kit API/type reference. */
export type ProjectCommands = { start?: string }

/** ProjectTime — documented for Open MAGO Kit API/type reference. */
export type ProjectTime = { created: number; updated: number; active: number; archived?: number }

/** PermissionID — documented for Open MAGO Kit API/type reference. */
export type PermissionID = string

/** PermissionSource — documented for Open MAGO Kit API/type reference. */
export type PermissionSource = { type: "tool"; messageID: string; id: string }

/** PermissionSavedID — documented for Open MAGO Kit API/type reference. */
export type PermissionSavedID = string

/** CommandInfo — documented for Open MAGO Kit API/type reference. */
export type CommandInfo = { name: string; description?: string }

/** RpcOutput — documented for Open MAGO Kit API/type reference. */
export type RpcOutput = { output?: any }

/** PermissionReply — documented for Open MAGO Kit API/type reference. */
export type PermissionReply = "once" | "always" | "reject"

/** PtyID — documented for Open MAGO Kit API/type reference. */
export type PtyID = string

/** JobStatus — documented for Open MAGO Kit API/type reference. */
export type JobStatus = "running" | "completed" | "error" | "cancelled"

/** JobTime — documented for Open MAGO Kit API/type reference. */
export type JobTime = { started: number; completed?: number }

/** FormMetadata1 — documented for Open MAGO Kit API/type reference. */
export type FormMetadata1 = { [x: string]: any }

/** FormWhen1 — documented for Open MAGO Kit API/type reference. */
export type FormWhen1 = { key: string; op: "eq" | "neq"; value: string | number | boolean }

/** FormValue1 — documented for Open MAGO Kit API/type reference. */
export type FormValue1 = string | number | boolean | Array<string>

/** SessionStatus — documented for Open MAGO Kit API/type reference. */
export type SessionStatus =
  | { type: "idle" }
  | {
      type: "retry"
      attempt: number
      message: string
      action?: { reason: string; provider: string; title: string; message: string; label: string; link?: string }
      next: number
    }
  | { type: "busy" }

/** SpaceName — documented for Open MAGO Kit API/type reference. */
export type SpaceName = string

/** SpaceKey — documented for Open MAGO Kit API/type reference. */
export type SpaceKey = string

/** SpaceValue — documented for Open MAGO Kit API/type reference. */
export type SpaceValue = string

/** SpaceRevision — documented for Open MAGO Kit API/type reference. */
export type SpaceRevision = number

/** PersistentPtyHandoff — documented for Open MAGO Kit API/type reference. */
export type PersistentPtyHandoff = { directory: string; instanceID: string; ticket: string; expiresAt: number }

/** AutomationID — documented for Open MAGO Kit API/type reference. */
export type AutomationID = string

/** AutomationTriggerAt — documented for Open MAGO Kit API/type reference. */
export type AutomationTriggerAt = { type: "at"; at: string; tz?: string }

/** AutomationDuration — documented for Open MAGO Kit API/type reference. */
export type AutomationDuration = string

/** AutomationTriggerCron — documented for Open MAGO Kit API/type reference. */
export type AutomationTriggerCron = { type: "cron"; cron: string; tz?: string }

/** AutomationTriggerEvent — documented for Open MAGO Kit API/type reference. */
export type AutomationTriggerEvent = { type: "event"; server: string; event: string; args?: { [x: string]: JsonValue } }

/** AutomationActionCode — documented for Open MAGO Kit API/type reference. */
export type AutomationActionCode = { type: "code"; code: string; args?: JsonValue }

/** AutomationActionShell — documented for Open MAGO Kit API/type reference. */
export type AutomationActionShell = { type: "shell"; command: string }

/** AutomationStatus — documented for Open MAGO Kit API/type reference. */
export type AutomationStatus = "active" | "paused" | "done"

/** AutomationOutcome — documented for Open MAGO Kit API/type reference. */
export type AutomationOutcome = "fired" | "late" | "skipped" | "disabled" | "failed" | "expired"

/** ArtifactCapability — documented for Open MAGO Kit API/type reference. */
export type ArtifactCapability = "static" | "server-code" | "sqlite" | "durable-objects"

/** ArtifactID — documented for Open MAGO Kit API/type reference. */
export type ArtifactID = string

/** ArtifactTime — documented for Open MAGO Kit API/type reference. */
export type ArtifactTime = { created: number; updated: number }

/** MachineInfo — documented for Open MAGO Kit API/type reference. */
export type MachineInfo = {
  id: string
  online: boolean
  paired: boolean
  os?: string
  arch?: string
  connection?: { kind: "websocket" | "iroh"; path?: "direct" | "relayed"; rtt?: number }
}

/** MachineReach — documented for Open MAGO Kit API/type reference. */
export type MachineReach = { type: "url"; url: string }

/** PushSettings — documented for Open MAGO Kit API/type reference. */
export type PushSettings = { paused: boolean; until?: number }

/** PushDeviceID — documented for Open MAGO Kit API/type reference. */
export type PushDeviceID = string

/** PushPlatform — documented for Open MAGO Kit API/type reference. */
export type PushPlatform = "android" | "ios"

/** PushLevel — documented for Open MAGO Kit API/type reference. */
export type PushLevel = "all" | "attention" | "none"

/** PushRegistered — documented for Open MAGO Kit API/type reference. */
export type PushRegistered = { publicKey: string }

/** SpaceEpoch — documented for Open MAGO Kit API/type reference. */
export type SpaceEpoch = string

/** SpaceCursor — documented for Open MAGO Kit API/type reference. */
export type SpaceCursor = string

/** ReferenceGitSource — documented for Open MAGO Kit API/type reference. */
export type ReferenceGitSource = { type: "git"; repository: string; branch?: string }

/** VcsBranch — documented for Open MAGO Kit API/type reference. */
export type VcsBranch = { current?: string; default?: string }

/** VcsBase — documented for Open MAGO Kit API/type reference. */
export type VcsBase = { name: string; ref: string; source: "reflog" | "default" }

/** VcsFileStatus — documented for Open MAGO Kit API/type reference. */
export type VcsFileStatus = {
  file: string
  additions: number
  deletions: number
  status: "added" | "deleted" | "modified"
}

/** VcsBranchList — documented for Open MAGO Kit API/type reference. */
export type VcsBranchList = Array<string>

/** WebSearchID — documented for Open MAGO Kit API/type reference. */
export type WebSearchID = string

/** WebSearchResult — documented for Open MAGO Kit API/type reference. */
export type WebSearchResult = { url: string; title?: string; content?: string; time: { published?: number } }

/** UsageLimitsMeter — documented for Open MAGO Kit API/type reference. */
export type UsageLimitsMeter = { percent: number; limited: boolean; resetsAt: number }

/** McpProtocol — documented for Open MAGO Kit API/type reference. */
export type McpProtocol = "legacy" | "auto" | "2026-07-28"

/** ConfigCompactionPercent — documented for Open MAGO Kit API/type reference. */
export type ConfigCompactionPercent = string

/** ConfigWorktree — documented for Open MAGO Kit API/type reference. */
export type ConfigWorktree = { directory: string }

/** ConfigModelReasoning — documented for Open MAGO Kit API/type reference. */
export type ConfigModelReasoning =
  | { supported: false }
  | { supported: true; toggle?: boolean; effort?: Array<string>; budget?: { min?: number; max?: number } }

/** ConfigShellOption — documented for Open MAGO Kit API/type reference. */
export type ConfigShellOption = { path: string; name: string; acceptable: boolean }

/** LocationPublicRef — documented for Open MAGO Kit API/type reference. */
export type LocationPublicRef = { directory: AbsolutePath }

/** FileSystemWrite — documented for Open MAGO Kit API/type reference. */
export type FileSystemWrite = { path: AbsolutePath }

/** ReferenceLocalSource — documented for Open MAGO Kit API/type reference. */
export type ReferenceLocalSource = { type: "local"; path: AbsolutePath }

/** WorktreeDirectory — documented for Open MAGO Kit API/type reference. */
export type WorktreeDirectory = { directory: AbsolutePath; strategy?: string }

/** WorktreeInfo — documented for Open MAGO Kit API/type reference. */
export type WorktreeInfo = { directory: AbsolutePath }

/** LocationPublicInfo — documented for Open MAGO Kit API/type reference. */
export type LocationPublicInfo = {
  directory: AbsolutePath
  project: { id: ProjectID; directory: AbsolutePath; canonical: AbsolutePath }
}

/** ModelRef — documented for Open MAGO Kit API/type reference. */
export type ModelRef = { id: string; providerID: ProviderID; variant?: string }

/** ProviderCache — documented for Open MAGO Kit API/type reference. */
export type ProviderCache = { ttl?: ProviderCacheTTL; warming?: ProviderCacheWarming }

/** ModelVariantSettings — documented for Open MAGO Kit API/type reference. */
export type ModelVariantSettings = { compaction?: ProviderCompaction; encoding?: ProviderEncoding } & {
  [x: string]: any
}

/** ConfigModelVariantSettings — documented for Open MAGO Kit API/type reference. */
export type ConfigModelVariantSettings = { compaction?: ProviderCompaction; encoding?: ProviderEncoding } & {
  [x: string]: JsonValue | null
}

/** PermissionRule — documented for Open MAGO Kit API/type reference. */
export type PermissionRule = { action: string; resource: string; effect: PermissionEffect }

/** PluginInfo — documented for Open MAGO Kit API/type reference. */
export type PluginInfo = { id?: PluginID; source: PluginSource; features: PluginFeatures; state: PluginState }

/** AutomationTarget — documented for Open MAGO Kit API/type reference. */
export type AutomationTarget = { session: SessionID; subagent?: never } | { subagent: AgentID; session?: never }

/** SessionForkBoundary — documented for Open MAGO Kit API/type reference. */
export type SessionForkBoundary =
  | { type: "before"; messageID: SessionMessageID }
  | { type: "through"; messageID: SessionMessageID }

/** SessionMessageAgentSelected — documented for Open MAGO Kit API/type reference. */
export type SessionMessageAgentSelected = {
  id: SessionMessageID
  metadata?: { [x: string]: JsonValue }
  time: { created: number }
  type: "agent-switched"
  agent: AgentID
  previous?: AgentID
}

/** SessionMessageSynthetic — documented for Open MAGO Kit API/type reference. */
export type SessionMessageSynthetic = {
  id: SessionMessageID
  metadata?: { [x: string]: JsonValue }
  time: { created: number }
  text: string
  description?: string
  type: "synthetic"
}

/** SessionMessageSystem — documented for Open MAGO Kit API/type reference. */
export type SessionMessageSystem = {
  id: SessionMessageID
  metadata?: { [x: string]: JsonValue }
  time: { created: number }
  type: "system"
  text: string
  description?: string
}

/** SessionMessageCompactionRunning — documented for Open MAGO Kit API/type reference. */
export type SessionMessageCompactionRunning = {
  type: "compaction"
  id: SessionMessageID
  metadata?: { [x: string]: JsonValue }
  time: { created: number }
  status: "running"
  reason: "auto" | "manual"
  summary: string
}

/** UsageLimitsBudgetModel — documented for Open MAGO Kit API/type reference. */
export type UsageLimitsBudgetModel = { providerID: ProviderID; modelID: string; name: string; spent?: MoneyUSD }

/** SessionGenerateResponse — documented for Open MAGO Kit API/type reference. */
export type SessionGenerateResponse = { data: { text: string; tokens: TokenUsageInfo; cost: MoneyUSD } }

/** FileSystemEntry — documented for Open MAGO Kit API/type reference. */
export type FileSystemEntry = { path: RelativePath; type: "file" | "directory" }

/** SessionRevert — documented for Open MAGO Kit API/type reference. */
export type SessionRevert = {
  messageID: SessionMessageID
  partID?: string
  snapshot?: SnapshotID
  files?: Array<FileDiffInfo>
}

/** GenerateImageOutput2 — documented for Open MAGO Kit API/type reference. */
export type GenerateImageOutput2 = { type: "image"; data: PromptBase64; mime: string; name?: string }

/** PromptFileAttachment — documented for Open MAGO Kit API/type reference. */
export type PromptFileAttachment = {
  data: PromptBase64
  mime: string
  source: PromptFileSource
  name?: string
  description?: string
  mention?: PromptMention
}

/** PromptAgentAttachment — documented for Open MAGO Kit API/type reference. */
export type PromptAgentAttachment = { name: string; mention?: PromptMention }

/** PromptSkillAttachment — documented for Open MAGO Kit API/type reference. */
export type PromptSkillAttachment = { id: SkillID; name: SkillName; text?: string; mention?: PromptMention }

/** SessionMessageSkill — documented for Open MAGO Kit API/type reference. */
export type SessionMessageSkill = {
  id: SessionMessageID
  metadata?: { [x: string]: JsonValue }
  time: { created: number }
  type: "skill"
  skill: SkillID
  name: SkillName
  text: string
}

/** SkillInfo — documented for Open MAGO Kit API/type reference. */
export type SkillInfo = {
  id: SkillID
  name: SkillName
  description?: string
  autoinvoke?: boolean
  path: AbsolutePath
  content: string
}

/** SessionInboxSynthetic — documented for Open MAGO Kit API/type reference. */
export type SessionInboxSynthetic = {
  id: SessionMessageID
  sessionID: SessionID
  time: { created: number }
  type: "synthetic"
  payload: SessionInboxSyntheticPayload
  delivery: SessionInboxDelivery
}

/** SessionInboxCompaction — documented for Open MAGO Kit API/type reference. */
export type SessionInboxCompaction = {
  id: SessionMessageID
  sessionID: SessionID
  time: { created: number }
  type: "compaction"
  payload: SessionInboxCompactionPayload
  delivery: SessionInboxDelivery
}

/** SessionMessageShell — documented for Open MAGO Kit API/type reference. */
export type SessionMessageShell = {
  id: SessionMessageID
  metadata?: { [x: string]: JsonValue }
  time: { created: number; completed?: number }
  type: "shell"
  shellID: ShellID
  command: string
  status: "running" | "exited" | "timeout" | "killed"
  exit?: number | "Infinity" | "-Infinity" | "NaN"
  output?: { output: string; cursor: number; size: number; truncated: boolean }
}

/** ShellInfo — documented for Open MAGO Kit API/type reference. */
export type ShellInfo = {
  id: ShellID
  status: "running" | "exited" | "timeout" | "killed"
  command: string
  cwd: string
  shell: string
  file: string
  pid?: number
  exit?: number
  signal?: string
  metadata: { [x: string]: any }
  time: { started: number; completed?: number }
}

/** ShellInfo1 — documented for Open MAGO Kit API/type reference. */
export type ShellInfo1 = {
  id: ShellID
  status: "running" | "exited" | "timeout" | "killed"
  command: string
  cwd: string
  shell: string
  file: string
  pid?: number
  exit?: number
  signal?: string
  metadata: { [x: string]: JsonValue }
  time: { started: number; completed?: number }
}

/** SessionMessageAssistantText — documented for Open MAGO Kit API/type reference. */
export type SessionMessageAssistantText = { type: "text"; text: string; native?: SessionMessageNative }

/** SessionMessageAssistantReasoning — documented for Open MAGO Kit API/type reference. */
export type SessionMessageAssistantReasoning = {
  type: "reasoning"
  text: string
  native?: SessionMessageNative
  time?: { created: number; completed?: number }
}

/** ToolContent — documented for Open MAGO Kit API/type reference. */
export type ToolContent = ToolTextContent | ToolFileContent

/** SessionMessageAssistantRetry — documented for Open MAGO Kit API/type reference. */
export type SessionMessageAssistantRetry = { attempt: number; at: number; error: SessionStructuredError }

/** SessionMessageCompactionFailed — documented for Open MAGO Kit API/type reference. */
export type SessionMessageCompactionFailed = {
  type: "compaction"
  id: SessionMessageID
  metadata?: { [x: string]: JsonValue }
  time: { created: number }
  status: "failed"
  reason: "auto" | "manual"
  error: SessionStructuredError
  cost?: MoneyUSD
  tokens?: TokenUsageInfo
}

/** SessionMessageIdle — documented for Open MAGO Kit API/type reference. */
export type SessionMessageIdle = {
  id: SessionMessageID
  metadata?: { [x: string]: JsonValue }
  time: { created: number }
  type: "idle"
  outcome: "succeeded" | "failed" | "interrupted"
  error?: SessionStructuredError
}

/** FormNumberField — documented for Open MAGO Kit API/type reference. */
export type FormNumberField = {
  key: string
  title?: string
  description?: string
  required?: boolean
  hidden?: boolean
  when?: Array<FormWhen>
  type: "number"
  minimum?: number | "Infinity" | "-Infinity" | "NaN"
  maximum?: number | "Infinity" | "-Infinity" | "NaN"
  default?: number | "Infinity" | "-Infinity" | "NaN"
}

/** FormIntegerField — documented for Open MAGO Kit API/type reference. */
export type FormIntegerField = {
  key: string
  title?: string
  description?: string
  required?: boolean
  hidden?: boolean
  when?: Array<FormWhen>
  type: "integer"
  minimum?: number | "Infinity" | "-Infinity" | "NaN"
  maximum?: number | "Infinity" | "-Infinity" | "NaN"
  default?: number | "Infinity" | "-Infinity" | "NaN"
}

/** FormBooleanField — documented for Open MAGO Kit API/type reference. */
export type FormBooleanField = {
  key: string
  title?: string
  description?: string
  required?: boolean
  hidden?: boolean
  when?: Array<FormWhen>
  type: "boolean"
  default?: boolean
}

/** FormStringField — documented for Open MAGO Kit API/type reference. */
export type FormStringField = {
  key: string
  title?: string
  description?: string
  required?: boolean
  hidden?: boolean
  when?: Array<FormWhen>
  type: "string"
  format?: "email" | "uri" | "date" | "date-time"
  minLength?: number
  maxLength?: number
  pattern?: string
  placeholder?: string
  default?: string
  options?: Array<FormOption>
  custom?: boolean
}

/** FormMultiselectField — documented for Open MAGO Kit API/type reference. */
export type FormMultiselectField = {
  key: string
  title?: string
  description?: string
  required?: boolean
  hidden?: boolean
  when?: Array<FormWhen>
  type: "multiselect"
  options: Array<FormOption>
  minItems?: number
  maxItems?: number
  custom?: boolean
  default?: Array<string>
}

/** FormAnswer — documented for Open MAGO Kit API/type reference. */
export type FormAnswer = { [x: string]: FormValue }

/** SessionStatsTools — documented for Open MAGO Kit API/type reference. */
export type SessionStatsTools =
  | { mode: "none" }
  | { mode: "summary"; totals: SessionStatsToolTotals }
  | { mode: "detail"; totals: SessionStatsToolTotals; usage: Array<SessionStatsToolUsage> }

/** InstructionEntryInfo — documented for Open MAGO Kit API/type reference. */
export type InstructionEntryInfo = { key: InstructionEntryKey; value: JsonValue }

/** InstructionEntrySnapshot — documented for Open MAGO Kit API/type reference. */
export type InstructionEntrySnapshot = Array<{ key: InstructionEntryKey; value: JsonValue; removed: boolean }>

/** EventLogSynced — documented for Open MAGO Kit API/type reference. */
export type EventLogSynced = { type: "log.synced"; aggregateID: string; seq?: EventSeq }

/** LocationRef — documented for Open MAGO Kit API/type reference. */
export type LocationRef = { directory: AbsolutePath; workspaceID?: WorkspaceID }

/** SessionMessageAssistantText1 — documented for Open MAGO Kit API/type reference. */
export type SessionMessageAssistantText1 = { type: "text"; text: string; native?: SessionMessageNative1 }

/** SessionMessageAssistantReasoning1 — documented for Open MAGO Kit API/type reference. */
export type SessionMessageAssistantReasoning1 = {
  type: "reasoning"
  text: string
  native?: SessionMessageNative1
  time?: { created: number; completed?: number }
}

/** ToolContent1 — documented for Open MAGO Kit API/type reference. */
export type ToolContent1 = ToolTextContent | ToolFileContent1

/** ModelCompatibility — documented for Open MAGO Kit API/type reference. */
export type ModelCompatibility = {
  reasoningField?: ModelReasoningField
  requireReasoning?: boolean
  maxTokensField?: ModelMaxTokensField
  requireFinishReason?: boolean
  requireAssistantAfterTool?: boolean
  supportsPromptCacheKey?: boolean
  streamUsage?: boolean
  cacheFormat?: ModelCacheFormat
  supportsThinkingBlockBinding?: boolean
  supportsEffortUpdates?: boolean
  mediaInput?: ModelMediaInput
}

/** ProviderCompatibility — documented for Open MAGO Kit API/type reference. */
export type ProviderCompatibility = {
  reasoningField?: ModelReasoningField
  requireReasoning?: boolean
  maxTokensField?: ModelMaxTokensField
  requireFinishReason?: boolean
  requireAssistantAfterTool?: boolean
  supportsPromptCacheKey?: boolean
  streamUsage?: boolean
  cacheFormat?: ModelCacheFormat
  mediaInput?: ModelMediaInput
}

/** ModelCapabilities — documented for Open MAGO Kit API/type reference. */
export type ModelCapabilities = {
  tools: boolean
  freeform?: Array<ToolFreeformFormat>
  input: Array<string>
  output: Array<string>
  temperature?: boolean
}

/** ModelCost — documented for Open MAGO Kit API/type reference. */
export type ModelCost = {
  tier?: { type: "context"; size: number }
  input: MoneyUSDPerMillionTokens
  output: MoneyUSDPerMillionTokens
  cache: { read: MoneyUSDPerMillionTokens; write: MoneyUSDPerMillionTokens }
}

/** GenerateVideoRunning — documented for Open MAGO Kit API/type reference. */
export type GenerateVideoRunning = { id: GenerateVideoID; status: "running" }

/** BlobInfo — documented for Open MAGO Kit API/type reference. */
export type BlobInfo = { id: BlobID; mime: string; bytes: number }

/** GenerateVideoError — documented for Open MAGO Kit API/type reference. */
export type GenerateVideoError = {
  id: GenerateVideoID
  status: "error"
  error: string
  reason: GenerateVideoErrorReason
}

/** GenerateChoiceAnswer — documented for Open MAGO Kit API/type reference. */
export type GenerateChoiceAnswer = {
  type: "choice"
  name: string
  choice: GenerateChoiceValue
  probabilities: Array<{ value: GenerateChoiceValue; probability: number }>
  confidence: number
}

/** VoiceModel — documented for Open MAGO Kit API/type reference. */
export type VoiceModel = {
  model: string
  name: string
  engine: string
  provider: string
  transports: Array<VoiceTransportType>
  available: boolean
}

/** VoiceTransport — documented for Open MAGO Kit API/type reference. */
export type VoiceTransport = VoiceWebRTCTransport | VoiceWebSocketTransport

/** IntegrationCommandMethod — documented for Open MAGO Kit API/type reference. */
export type IntegrationCommandMethod = {
  id: IntegrationMethodID
  type: "command"
  label: string
  command: Array<string>
}

/** CredentialOAuth — documented for Open MAGO Kit API/type reference. */
export type CredentialOAuth = {
  type: "oauth"
  methodID: IntegrationMethodID
  refresh: string
  access: string
  expires: number
  metadata?: { [x: string]: JsonValue }
}

/** CredentialExternal — documented for Open MAGO Kit API/type reference. */
export type CredentialExternal = {
  type: "external"
  methodID: IntegrationMethodID
  metadata?: { [x: string]: JsonValue }
}

/** ConnectionCredentialInfo — documented for Open MAGO Kit API/type reference. */
export type ConnectionCredentialInfo = {
  type: "credential"
  id: CredentialID
  label: string
  method: "key" | "oauth" | "external"
  status?: ConnectionStatus
}

/** ConnectionEnvInfo — documented for Open MAGO Kit API/type reference. */
export type ConnectionEnvInfo = { type: "env"; name: string; status?: ConnectionStatus }

/** IntegrationAttempt — documented for Open MAGO Kit API/type reference. */
export type IntegrationAttempt = {
  attemptID: IntegrationAttemptID
  url: string
  instructions: string
  mode: "auto" | "code"
  paste?: true
  time: { created: number; expires: number }
}

/** IntegrationCommandAttempt — documented for Open MAGO Kit API/type reference. */
export type IntegrationCommandAttempt = { attemptID: IntegrationAttemptID; time: { created: number; expires: number } }

/** McpServer — documented for Open MAGO Kit API/type reference. */
export type McpServer = {
  name: string
  status: McpStatusConnected | McpStatusPending | McpStatusDisabled | McpStatusFailed | McpStatusNeedsAuth
  title?: string
  integrationID?: IntegrationID
}

/** McpResourceCatalog — documented for Open MAGO Kit API/type reference. */
export type McpResourceCatalog = { resources: Array<McpResource>; templates: Array<McpResourceTemplate> }

/** Project — documented for Open MAGO Kit API/type reference. */
export type Project = {
  id: ProjectID
  canonical: AbsolutePath
  vcs?: ProjectVcs
  name?: string
  icon?: ProjectIcon
  commands?: ProjectCommands
  time: ProjectTime
  sandboxes: Array<string>
}

/** PermissionRequest — documented for Open MAGO Kit API/type reference. */
export type PermissionRequest = {
  id: PermissionID
  sessionID: SessionID
  action: string
  resources: Array<string>
  save?: Array<string>
  metadata?: { [x: string]: JsonValue }
  source?: PermissionSource
  message?: string
}

/** PermissionSavedInfo — documented for Open MAGO Kit API/type reference. */
export type PermissionSavedInfo = {
  id: PermissionSavedID
  projectID: ProjectID
  action: string
  resource: string
  time: { created: number; updated: number }
}

/** Pty — documented for Open MAGO Kit API/type reference. */
export type Pty = {
  id: PtyID
  title: string
  command: string
  args: Array<string>
  cwd: string
  status: "running" | "exited"
  pid: number
  exitCode?: number
}

/** PersistentPtyInfo — documented for Open MAGO Kit API/type reference. */
export type PersistentPtyInfo = {
  id: PtyID
  title: string
  command: string
  args: Array<string>
  cwd: string
  status: "running" | "exited"
  pid: number
  exitCode?: number
  sessionID: SessionID
  userTitle: string | null
  foregroundProcess: string | null
  size: { cols: number; rows: number }
  output: { head: number; tail: number }
}

/** PersistentPtyReadResult — documented for Open MAGO Kit API/type reference. */
export type PersistentPtyReadResult = {
  ptyID: PtyID
  title: string
  cwd: string
  foregroundProcess: string | null
  screen: { text: string; cols: number; rows: number; cursor: { x: number; y: number } }
}

/** JobShell — documented for Open MAGO Kit API/type reference. */
export type JobShell = {
  kind: "shell"
  id: string
  sessionID: SessionID
  status: JobStatus
  title?: string
  time: JobTime
  shellID: string
  command: string
}

/** JobSubagent — documented for Open MAGO Kit API/type reference. */
export type JobSubagent = {
  kind: "subagent"
  id: string
  sessionID: SessionID
  status: JobStatus
  title?: string
  time: JobTime
  childSessionID: SessionID
  agent: string
  description: string
}

/** JobImage — documented for Open MAGO Kit API/type reference. */
export type JobImage = {
  kind: "image"
  id: string
  sessionID: SessionID
  status: JobStatus
  title?: string
  time: JobTime
  path: string
  model: string
}

/** JobVideo — documented for Open MAGO Kit API/type reference. */
export type JobVideo = {
  kind: "video"
  id: string
  sessionID: SessionID
  status: JobStatus
  title?: string
  time: JobTime
  path: string
}

/** JobCodeMode — documented for Open MAGO Kit API/type reference. */
export type JobCodeMode = {
  kind: "codemode"
  id: string
  sessionID: SessionID
  status: JobStatus
  title?: string
  time: JobTime
}

/** FormStringField1 — documented for Open MAGO Kit API/type reference. */
export type FormStringField1 = {
  key: string
  title?: string
  description?: string
  required?: boolean
  hidden?: boolean
  when?: Array<FormWhen1>
  type: "string"
  format?: "email" | "uri" | "date" | "date-time"
  minLength?: number
  maxLength?: number
  pattern?: string
  placeholder?: string
  default?: string
  options?: Array<FormOption>
  custom?: boolean
}

/** FormNumberField1 — documented for Open MAGO Kit API/type reference. */
export type FormNumberField1 = {
  key: string
  title?: string
  description?: string
  required?: boolean
  hidden?: boolean
  when?: Array<FormWhen1>
  type: "number"
  minimum?: number
  maximum?: number
  default?: number
}

/** FormIntegerField1 — documented for Open MAGO Kit API/type reference. */
export type FormIntegerField1 = {
  key: string
  title?: string
  description?: string
  required?: boolean
  hidden?: boolean
  when?: Array<FormWhen1>
  type: "integer"
  minimum?: number
  maximum?: number
  default?: number
}

/** FormBooleanField1 — documented for Open MAGO Kit API/type reference. */
export type FormBooleanField1 = {
  key: string
  title?: string
  description?: string
  required?: boolean
  hidden?: boolean
  when?: Array<FormWhen1>
  type: "boolean"
  default?: boolean
}

/** FormMultiselectField1 — documented for Open MAGO Kit API/type reference. */
export type FormMultiselectField1 = {
  key: string
  title?: string
  description?: string
  required?: boolean
  hidden?: boolean
  when?: Array<FormWhen1>
  type: "multiselect"
  options: Array<FormOption>
  minItems?: number
  maxItems?: number
  custom?: boolean
  default?: Array<string>
}

/** FormAnswer1 — documented for Open MAGO Kit API/type reference. */
export type FormAnswer1 = { [x: string]: FormValue1 }

/** SpaceEntry — documented for Open MAGO Kit API/type reference. */
export type SpaceEntry = { key: SpaceKey; value: SpaceValue }

/** AutomationTriggerEvery — documented for Open MAGO Kit API/type reference. */
export type AutomationTriggerEvery = { type: "every"; every: AutomationDuration; tz?: string }

/** ArtifactProvider — documented for Open MAGO Kit API/type reference. */
export type ArtifactProvider = { id: string; name: string; capabilities: Array<ArtifactCapability>; default: boolean }

/** ArtifactInfo — documented for Open MAGO Kit API/type reference. */
export type ArtifactInfo = {
  id: ArtifactID
  provider: string
  sessionID?: SessionID
  title: string
  entry: string
  url: string
  time: ArtifactTime
}

/** MachineInvite — documented for Open MAGO Kit API/type reference. */
export type MachineInvite = {
  name: string
  join: string
  expires: number
  reach: Array<MachineReach | { type: "iroh" }>
}

/** PushDeviceSettings — documented for Open MAGO Kit API/type reference. */
export type PushDeviceSettings = { default: PushLevel }

/** PushBell — documented for Open MAGO Kit API/type reference. */
export type PushBell = { level: PushLevel; until?: number }

/** VcsInfo — documented for Open MAGO Kit API/type reference. */
export type VcsInfo = { provider?: string; branch: VcsBranch }

/** WebSearchProvider — documented for Open MAGO Kit API/type reference. */
export type WebSearchProvider = { id: WebSearchID; name: string }

/** UsageLimitsGo — documented for Open MAGO Kit API/type reference. */
export type UsageLimitsGo = { rolling: UsageLimitsMeter; weekly: UsageLimitsMeter; monthly: UsageLimitsMeter }

/** ConfigModelCapabilities — documented for Open MAGO Kit API/type reference. */
export type ConfigModelCapabilities = {
  tools?: boolean
  freeform?: Array<ToolFreeformFormat>
  input?: Array<string>
  output?: Array<string>
  temperature?: boolean
  reasoning?: ConfigModelReasoning
}

/** SessionMessageLocationSwitched — documented for Open MAGO Kit API/type reference. */
export type SessionMessageLocationSwitched = {
  id: SessionMessageID
  metadata?: { [x: string]: JsonValue }
  time: { created: number }
  type: "location-switched"
  projectID?: ProjectID
  subpath?: RelativePath
  location: LocationPublicRef
  previous?: { location: LocationPublicRef; projectID?: ProjectID; subpath?: RelativePath } | null
}

/** SessionInboxMovePayload — documented for Open MAGO Kit API/type reference. */
export type SessionInboxMovePayload = { projectID: ProjectID; subpath?: RelativePath; location: LocationPublicRef }

/** V2EventRpc — documented for Open MAGO Kit API/type reference. */
export type V2EventRpc = {
  id: EventID
  created: number
  metadata?: { [x: string]: any } | undefined
  type: `${"rpc."}${string}`
  location: LocationPublicRef
  data: { [x: string]: any }
}

/** V2EventServerConnected — documented for Open MAGO Kit API/type reference. */
export type V2EventServerConnected = {
  id: EventID
  metadata?: { [x: string]: any } | undefined
  location?: LocationPublicRef | undefined
  type: "server.connected"
  data: { stream?: string | undefined }
}

/** ReferenceSource — documented for Open MAGO Kit API/type reference. */
export type ReferenceSource = ReferenceLocalSource | ReferenceGitSource

/** WorktreeList — documented for Open MAGO Kit API/type reference. */
export type WorktreeList = Array<WorktreeDirectory>

/** SessionMessageModelSelected — documented for Open MAGO Kit API/type reference. */
export type SessionMessageModelSelected = {
  id: SessionMessageID
  metadata?: { [x: string]: JsonValue }
  time: { created: number }
  type: "model-switched"
  model: ModelRef
  previous?: ModelRef
}

/** SessionMessageCompactionCompleted — documented for Open MAGO Kit API/type reference. */
export type SessionMessageCompactionCompleted = {
  type: "compaction"
  id: SessionMessageID
  metadata?: { [x: string]: JsonValue }
  time: { created: number }
  status: "completed"
  reason: "auto" | "manual"
  model?: ModelRef
  native?: SessionMessageNative
  summary: string
  cost?: MoneyUSD
  tokens?: TokenUsageInfo
}

/** SessionStatsModelUsage — documented for Open MAGO Kit API/type reference. */
export type SessionStatsModelUsage = { model: ModelRef; steps: number; tokens: TokenUsageInfo; cost: MoneyUSD }

/** ProviderSettings — documented for Open MAGO Kit API/type reference. */
export type ProviderSettings = {
  timeout?: number | false
  headerTimeout?: number | false
  chunkTimeout?: number | false
  compaction?: ProviderCompaction
  cache?: ProviderCache
  transport?: ProviderTransport
  encoding?: ProviderEncoding
  tls?: ProviderTls
} & { [x: string]: any }

/** ModelSettings — documented for Open MAGO Kit API/type reference. */
export type ModelSettings = { compaction?: ProviderCompaction; cache?: ProviderCache; encoding?: ProviderEncoding } & {
  [x: string]: any
}

/** ConfigProviderSettings — documented for Open MAGO Kit API/type reference. */
export type ConfigProviderSettings = {
  timeout?: number | false
  headerTimeout?: number | false
  chunkTimeout?: number | false
  compaction?: ProviderCompaction
  cache?: ProviderCache
  transport?: ProviderTransport
  encoding?: ProviderEncoding
  tls?: ProviderTls
} & { [x: string]: JsonValue | null }

/** ConfigModelSettings — documented for Open MAGO Kit API/type reference. */
export type ConfigModelSettings = {
  compaction?: ProviderCompaction
  cache?: ProviderCache
  encoding?: ProviderEncoding
} & { [x: string]: JsonValue | null }

/** ModelVariant — documented for Open MAGO Kit API/type reference. */
export type ModelVariant = {
  id: string
  settings?: ModelVariantSettings
  headers?: { [x: string]: string }
  body?: { [x: string]: any }
}

/** PermissionRuleset — documented for Open MAGO Kit API/type reference. */
export type PermissionRuleset = Array<PermissionRule>

/** AutomationActionPrompt — documented for Open MAGO Kit API/type reference. */
export type AutomationActionPrompt = { type: "prompt"; prompt: string; to: AutomationTarget }

/** UsageLimitsBudget — documented for Open MAGO Kit API/type reference. */
export type UsageLimitsBudget = {
  id: string
  limit: MoneyUSD
  spent: MoneyUSD
  scope: "each" | "combined"
  per: "set" | "model"
  coverage: "all" | "models"
  models: Array<UsageLimitsBudgetModel>
  vendors: Array<string>
  inputPriceAtLeast?: MoneyUSDPerMillionTokens
  picked: boolean
  shared: boolean
  resetsAt: number
}

/** GenerateImageResult — documented for Open MAGO Kit API/type reference. */
export type GenerateImageResult = {
  images: Array<GenerateImageOutput2>
  cost?: MoneyUSD
  tokens?: GenerateUsage
  native?: GenerateNative
}

/** SessionInboxUserPayload — documented for Open MAGO Kit API/type reference. */
export type SessionInboxUserPayload = {
  text: string
  files?: Array<PromptFileAttachment>
  agents?: Array<PromptAgentAttachment>
  skills?: Array<PromptSkillAttachment>
  metadata?: { [x: string]: JsonValue }
}

/** SessionMessageUser — documented for Open MAGO Kit API/type reference. */
export type SessionMessageUser = {
  id: SessionMessageID
  metadata?: { [x: string]: JsonValue }
  time: { created: number }
  text: string
  files?: Array<PromptFileAttachment>
  agents?: Array<PromptAgentAttachment>
  skills?: Array<PromptSkillAttachment>
  type: "user"
}

/** SessionInboxUserPayload1 — documented for Open MAGO Kit API/type reference. */
export type SessionInboxUserPayload1 = {
  text: string
  files?: Array<PromptFileAttachment>
  agents?: Array<PromptAgentAttachment>
  skills?: Array<PromptSkillAttachment>
  metadata?: { [x: string]: any }
}

/** SessionMessageToolStateCompleted — documented for Open MAGO Kit API/type reference. */
export type SessionMessageToolStateCompleted = {
  status: "completed"
  input: { [x: string]: JsonValue }
  content: [ToolContent, ...Array<ToolContent>]
  metadata?: { [x: string]: JsonValue }
}

/** SessionMessageToolStateError — documented for Open MAGO Kit API/type reference. */
export type SessionMessageToolStateError = {
  status: "error"
  input: { [x: string]: JsonValue }
  error: SessionStructuredError
  content?: [ToolContent, ...Array<ToolContent>]
  metadata?: { [x: string]: JsonValue }
}

/** FormField — documented for Open MAGO Kit API/type reference. */
export type FormField =
  | FormStringField
  | FormNumberField
  | FormIntegerField
  | FormBooleanField
  | FormMultiselectField
  | FormExternalField

/** FormState — documented for Open MAGO Kit API/type reference. */
export type FormState =
  | { status: "pending" }
  | { status: "answered"; answer: FormAnswer }
  | { status: "cancelled"; message?: string }

/** SessionAgentSelected — documented for Open MAGO Kit API/type reference. */
export type SessionAgentSelected = {
  id: EventID
  created: number
  metadata?: { [x: string]: any }
  type: "session.agent.selected"
  durable: { aggregateID: string; seq: EventSeq; version: 1 }
  location?: LocationRef
  data: { sessionID: SessionID; agent: AgentID; previous?: AgentID }
}

/** SessionModelSelected — documented for Open MAGO Kit API/type reference. */
export type SessionModelSelected = {
  id: EventID
  created: number
  metadata?: { [x: string]: any }
  type: "session.model.selected"
  durable: { aggregateID: string; seq: EventSeq; version: 1 }
  location?: LocationRef
  data: { sessionID: SessionID; model: ModelRef; previous?: ModelRef }
}

/** SessionMoved — documented for Open MAGO Kit API/type reference. */
export type SessionMoved = {
  id: EventID
  created: number
  metadata?: { [x: string]: any }
  type: "session.moved"
  durable: { aggregateID: string; seq: EventSeq; version: 1 }
  location?: LocationRef
  data: { sessionID: SessionID; location: LocationRef; projectID: ProjectID; subpath?: RelativePath }
}

/** SessionRenamed — documented for Open MAGO Kit API/type reference. */
export type SessionRenamed = {
  id: EventID
  created: number
  metadata?: { [x: string]: any }
  type: "session.renamed"
  durable: { aggregateID: string; seq: EventSeq; version: 1 }
  location?: LocationRef
  data: { sessionID: SessionID; title: string }
}

/** SessionMetadataUpdated — documented for Open MAGO Kit API/type reference. */
export type SessionMetadataUpdated = {
  id: EventID
  created: number
  metadata?: { [x: string]: any }
  type: "session.metadata.updated"
  durable: { aggregateID: string; seq: EventSeq; version: 1 }
  location?: LocationRef
  data: { sessionID: SessionID; metadata: SessionMetadata }
}

/** SessionViewed — documented for Open MAGO Kit API/type reference. */
export type SessionViewed = {
  id: EventID
  created: number
  metadata?: { [x: string]: any }
  type: "session.viewed"
  durable: { aggregateID: string; seq: EventSeq; version: 1 }
  location?: LocationRef
  data: { sessionID: SessionID; idle: number }
}

/** SessionArchived — documented for Open MAGO Kit API/type reference. */
export type SessionArchived = {
  id: EventID
  created: number
  metadata?: { [x: string]: any }
  type: "session.archived"
  durable: { aggregateID: string; seq: EventSeq; version: 1 }
  location?: LocationRef
  data: { sessionID: SessionID }
}

/** SessionUnarchived — documented for Open MAGO Kit API/type reference. */
export type SessionUnarchived = {
  id: EventID
  created: number
  metadata?: { [x: string]: any }
  type: "session.unarchived"
  durable: { aggregateID: string; seq: EventSeq; version: 1 }
  location?: LocationRef
  data: { sessionID: SessionID }
}

/** SessionDeleted — documented for Open MAGO Kit API/type reference. */
export type SessionDeleted = {
  id: EventID
  created: number
  metadata?: { [x: string]: any }
  type: "session.deleted"
  durable: { aggregateID: string; seq: EventSeq; version: 2 }
  location?: LocationRef
  data: { sessionID: SessionID }
}

/** SessionForked — documented for Open MAGO Kit API/type reference. */
export type SessionForked = {
  id: EventID
  created: number
  metadata?: { [x: string]: any }
  type: "session.forked"
  durable: { aggregateID: string; seq: EventSeq; version: 2 }
  location?: LocationRef
  data: {
    sessionID: SessionID
    parentID: SessionID
    boundary: SessionForkBoundary
    instructions?: { [x: InstructionKey]: InstructionHash }
    instructionEntries?: InstructionEntrySnapshot
  }
}

/** SessionInboxDelivered — documented for Open MAGO Kit API/type reference. */
export type SessionInboxDelivered = {
  id: EventID
  created: number
  metadata?: { [x: string]: any }
  type: "session.inbox.delivered"
  durable: { aggregateID: string; seq: EventSeq; version: 1 }
  location?: LocationRef
  data: { sessionID: SessionID; inboxID: SessionMessageID }
}

/** SessionInboxMovePayload1 — documented for Open MAGO Kit API/type reference. */
export type SessionInboxMovePayload1 = { location: LocationRef; projectID: ProjectID; subpath?: RelativePath }

/** SessionInboxCancelled — documented for Open MAGO Kit API/type reference. */
export type SessionInboxCancelled = {
  id: EventID
  created: number
  metadata?: { [x: string]: any }
  type: "session.inbox.cancelled"
  durable: { aggregateID: string; seq: EventSeq; version: 1 }
  location?: LocationRef
  data: { sessionID: SessionID; inboxID: SessionMessageID }
}

/** SessionInboxDeliveryChanged — documented for Open MAGO Kit API/type reference. */
export type SessionInboxDeliveryChanged = {
  id: EventID
  created: number
  metadata?: { [x: string]: any }
  type: "session.inbox.delivery.changed"
  durable: { aggregateID: string; seq: EventSeq; version: 1 }
  location?: LocationRef
  data: { sessionID: SessionID; inboxID: SessionMessageID; delivery: SessionInboxDelivery }
}

/** SessionExecutionStarted — documented for Open MAGO Kit API/type reference. */
export type SessionExecutionStarted = {
  id: EventID
  created: number
  metadata?: { [x: string]: any }
  type: "session.execution.started"
  durable: { aggregateID: string; seq: EventSeq; version: 1 }
  location?: LocationRef
  data: { sessionID: SessionID }
}

/** SessionExecutionSucceeded — documented for Open MAGO Kit API/type reference. */
export type SessionExecutionSucceeded = {
  id: EventID
  created: number
  metadata?: { [x: string]: any }
  type: "session.execution.succeeded"
  durable: { aggregateID: string; seq: EventSeq; version: 1 }
  location?: LocationRef
  data: { sessionID: SessionID }
}

/** SessionExecutionFailed — documented for Open MAGO Kit API/type reference. */
export type SessionExecutionFailed = {
  id: EventID
  created: number
  metadata?: { [x: string]: any }
  type: "session.execution.failed"
  durable: { aggregateID: string; seq: EventSeq; version: 1 }
  location?: LocationRef
  data: { sessionID: SessionID; error: SessionStructuredError }
}

/** SessionExecutionInterrupted — documented for Open MAGO Kit API/type reference. */
export type SessionExecutionInterrupted = {
  id: EventID
  created: number
  metadata?: { [x: string]: any }
  type: "session.execution.interrupted"
  durable: { aggregateID: string; seq: EventSeq; version: 1 }
  location?: LocationRef
  data: { sessionID: SessionID; reason: "user" | "shutdown" | "superseded" | "inactivity" }
}

/** SessionInstructionsUpdated — documented for Open MAGO Kit API/type reference. */
export type SessionInstructionsUpdated = {
  id: EventID
  created: number
  metadata?: { [x: string]: any }
  type: "session.instructions.updated"
  durable: { aggregateID: string; seq: EventSeq; version: 2 }
  location?: LocationRef
  data: { sessionID: SessionID; delta: { [x: string]: InstructionHash | "removed" }; text?: string }
}

/** SessionSynthetic — documented for Open MAGO Kit API/type reference. */
export type SessionSynthetic = {
  id: EventID
  created: number
  metadata?: { [x: string]: any }
  type: "session.synthetic"
  durable: { aggregateID: string; seq: EventSeq; version: 1 }
  location?: LocationRef
  data: { sessionID: SessionID; text: string; description?: string; metadata?: { [x: string]: any } }
}

/** SessionSkillActivated — documented for Open MAGO Kit API/type reference. */
export type SessionSkillActivated = {
  id: EventID
  created: number
  metadata?: { [x: string]: any }
  type: "session.skill.activated"
  durable: { aggregateID: string; seq: EventSeq; version: 1 }
  location?: LocationRef
  data: { sessionID: SessionID; id: SkillID; name: SkillName; text: string }
}

/** SessionShellStarted — documented for Open MAGO Kit API/type reference. */
export type SessionShellStarted = {
  id: EventID
  created: number
  metadata?: { [x: string]: any }
  type: "session.shell.started"
  durable: { aggregateID: string; seq: EventSeq; version: 1 }
  location?: LocationRef
  data: { sessionID: SessionID; shell: ShellInfo }
}

/** SessionShellEnded — documented for Open MAGO Kit API/type reference. */
export type SessionShellEnded = {
  id: EventID
  created: number
  metadata?: { [x: string]: any }
  type: "session.shell.ended"
  durable: { aggregateID: string; seq: EventSeq; version: 1 }
  location?: LocationRef
  data: {
    sessionID: SessionID
    shell: ShellInfo
    output: { output: string; cursor: number; size: number; truncated: boolean }
  }
}

/** SessionStepStarted — documented for Open MAGO Kit API/type reference. */
export type SessionStepStarted = {
  id: EventID
  created: number
  metadata?: { [x: string]: any }
  type: "session.step.started"
  durable: { aggregateID: string; seq: EventSeq; version: 1 }
  location?: LocationRef
  data: {
    sessionID: SessionID
    assistantMessageID: SessionMessageID
    agent: AgentID
    model: ModelRef
    snapshot?: SnapshotID
    started: number
  }
}

/** SessionStepFirstToken — documented for Open MAGO Kit API/type reference. */
export type SessionStepFirstToken = {
  id: EventID
  created: number
  metadata?: { [x: string]: any }
  type: "session.step.first-token"
  durable: { aggregateID: string; seq: EventSeq; version: 1 }
  location?: LocationRef
  data: { sessionID: SessionID; assistantMessageID: SessionMessageID }
}

/** SessionStepStreamed — documented for Open MAGO Kit API/type reference. */
export type SessionStepStreamed = {
  id: EventID
  created: number
  metadata?: { [x: string]: any }
  type: "session.step.streamed"
  durable: { aggregateID: string; seq: EventSeq; version: 1 }
  location?: LocationRef
  data: { sessionID: SessionID; assistantMessageID: SessionMessageID }
}

/** SessionStepEnded — documented for Open MAGO Kit API/type reference. */
export type SessionStepEnded = {
  id: EventID
  created: number
  metadata?: { [x: string]: any }
  type: "session.step.ended"
  durable: { aggregateID: string; seq: EventSeq; version: 1 }
  location?: LocationRef
  data: {
    sessionID: SessionID
    assistantMessageID: SessionMessageID
    finish: "stop" | "length" | "tool-calls" | "content-filter" | "error" | "unknown"
    rawFinish?: string
    native?: SessionMessageNative1
    cost: MoneyUSD
    tokens: TokenUsageInfo
    snapshot?: SnapshotID
    files?: Array<RelativePath>
  }
}

/** SessionStepFailed — documented for Open MAGO Kit API/type reference. */
export type SessionStepFailed = {
  id: EventID
  created: number
  metadata?: { [x: string]: any }
  type: "session.step.failed"
  durable: { aggregateID: string; seq: EventSeq; version: 1 }
  location?: LocationRef
  data: {
    sessionID: SessionID
    assistantMessageID: SessionMessageID
    error: SessionStructuredError
    finish?: "content-filter"
    rawFinish?: string
    native?: SessionMessageNative1
    cost?: MoneyUSD
    tokens?: TokenUsageInfo
    snapshot?: SnapshotID
    files?: Array<RelativePath>
  }
}

/** SessionTextStarted — documented for Open MAGO Kit API/type reference. */
export type SessionTextStarted = {
  id: EventID
  created: number
  metadata?: { [x: string]: any }
  type: "session.text.started"
  durable: { aggregateID: string; seq: EventSeq; version: 1 }
  location?: LocationRef
  data: { sessionID: SessionID; assistantMessageID: SessionMessageID; ordinal: number }
}

/** SessionTextEnded — documented for Open MAGO Kit API/type reference. */
export type SessionTextEnded = {
  id: EventID
  created: number
  metadata?: { [x: string]: any }
  type: "session.text.ended"
  durable: { aggregateID: string; seq: EventSeq; version: 1 }
  location?: LocationRef
  data: {
    sessionID: SessionID
    assistantMessageID: SessionMessageID
    ordinal: number
    text: string
    native?: SessionMessageNative1
  }
}

/** SessionReasoningStarted — documented for Open MAGO Kit API/type reference. */
export type SessionReasoningStarted = {
  id: EventID
  created: number
  metadata?: { [x: string]: any }
  type: "session.reasoning.started"
  durable: { aggregateID: string; seq: EventSeq; version: 1 }
  location?: LocationRef
  data: { sessionID: SessionID; assistantMessageID: SessionMessageID; ordinal: number; native?: SessionMessageNative1 }
}

/** SessionReasoningEnded — documented for Open MAGO Kit API/type reference. */
export type SessionReasoningEnded = {
  id: EventID
  created: number
  metadata?: { [x: string]: any }
  type: "session.reasoning.ended"
  durable: { aggregateID: string; seq: EventSeq; version: 1 }
  location?: LocationRef
  data: {
    sessionID: SessionID
    assistantMessageID: SessionMessageID
    ordinal: number
    text: string
    native?: SessionMessageNative1
  }
}

/** SessionToolInputStarted — documented for Open MAGO Kit API/type reference. */
export type SessionToolInputStarted = {
  id: EventID
  created: number
  metadata?: { [x: string]: any }
  type: "session.tool.input.started"
  durable: { aggregateID: string; seq: EventSeq; version: 1 }
  location?: LocationRef
  data: { sessionID: SessionID; assistantMessageID: SessionMessageID; id: string; name: string }
}

/** SessionToolInputEnded — documented for Open MAGO Kit API/type reference. */
export type SessionToolInputEnded = {
  id: EventID
  created: number
  metadata?: { [x: string]: any }
  type: "session.tool.input.ended"
  durable: { aggregateID: string; seq: EventSeq; version: 1 }
  location?: LocationRef
  data: { sessionID: SessionID; assistantMessageID: SessionMessageID; id: string; text: string }
}

/** SessionToolCalled — documented for Open MAGO Kit API/type reference. */
export type SessionToolCalled = {
  id: EventID
  created: number
  metadata?: { [x: string]: any }
  type: "session.tool.called"
  durable: { aggregateID: string; seq: EventSeq; version: 1 }
  location?: LocationRef
  data: {
    sessionID: SessionID
    assistantMessageID: SessionMessageID
    id: string
    input: { [x: string]: any }
    executed: boolean
    native?: SessionMessageNative1
  }
}

/** SessionRetryScheduled — documented for Open MAGO Kit API/type reference. */
export type SessionRetryScheduled = {
  id: EventID
  created: number
  metadata?: { [x: string]: any }
  type: "session.retry.scheduled"
  durable: { aggregateID: string; seq: EventSeq; version: 1 }
  location?: LocationRef
  data: {
    sessionID: SessionID
    assistantMessageID: SessionMessageID
    attempt: number
    at: number
    error: SessionStructuredError
  }
}

/** SessionCompactionStarted — documented for Open MAGO Kit API/type reference. */
export type SessionCompactionStarted = {
  id: EventID
  created: number
  metadata?: { [x: string]: any }
  type: "session.compaction.started"
  durable: { aggregateID: string; seq: EventSeq; version: 1 }
  location?: LocationRef
  data: { sessionID: SessionID; reason: "auto" | "manual"; inputID?: SessionMessageID }
}

/** SessionCompactionEnded — documented for Open MAGO Kit API/type reference. */
export type SessionCompactionEnded = {
  id: EventID
  created: number
  metadata?: { [x: string]: any }
  type: "session.compaction.ended"
  durable: { aggregateID: string; seq: EventSeq; version: 1 }
  location?: LocationRef
  data: {
    sessionID: SessionID
    reason: "auto" | "manual"
    model?: ModelRef
    native?: SessionMessageNative1
    text: string
    cost?: MoneyUSD
    tokens?: TokenUsageInfo
  }
}

/** SessionCompactionFailed — documented for Open MAGO Kit API/type reference. */
export type SessionCompactionFailed = {
  id: EventID
  created: number
  metadata?: { [x: string]: any }
  type: "session.compaction.failed"
  durable: { aggregateID: string; seq: EventSeq; version: 1 }
  location?: LocationRef
  data: {
    sessionID: SessionID
    reason: "auto" | "manual"
    error: SessionStructuredError
    inputID?: SessionMessageID
    cost?: MoneyUSD
    tokens?: TokenUsageInfo
  }
}

/** SessionRevertStaged — documented for Open MAGO Kit API/type reference. */
export type SessionRevertStaged = {
  id: EventID
  created: number
  metadata?: { [x: string]: any }
  type: "session.revert.staged"
  durable: { aggregateID: string; seq: EventSeq; version: 1 }
  location?: LocationRef
  data: { sessionID: SessionID; revert: SessionRevert }
}

/** SessionRevertCleared — documented for Open MAGO Kit API/type reference. */
export type SessionRevertCleared = {
  id: EventID
  created: number
  metadata?: { [x: string]: any }
  type: "session.revert.cleared"
  durable: { aggregateID: string; seq: EventSeq; version: 1 }
  location?: LocationRef
  data: { sessionID: SessionID }
}

/** SessionRevertCommitted — documented for Open MAGO Kit API/type reference. */
export type SessionRevertCommitted = {
  id: EventID
  created: number
  metadata?: { [x: string]: any }
  type: "session.revert.committed"
  durable: { aggregateID: string; seq: EventSeq; version: 1 }
  location?: LocationRef
  data: { sessionID: SessionID; to: SessionMessageID }
}

/** SessionUsageRecorded — documented for Open MAGO Kit API/type reference. */
export type SessionUsageRecorded = {
  id: EventID
  created: number
  metadata?: { [x: string]: any }
  type: "session.usage.recorded"
  durable: { aggregateID: string; seq: EventSeq; version: 1 }
  location?: LocationRef
  data: { sessionID: SessionID; source: "title" | "compaction" | "generate"; cost: MoneyUSD; tokens: TokenUsageInfo }
}

/** LocationShutdown — documented for Open MAGO Kit API/type reference. */
export type LocationShutdown = {
  id: EventID
  created: number
  metadata?: { [x: string]: any }
  type: "location.shutdown"
  location?: LocationRef
  data: {}
}

/** ModelsDevRefreshed — documented for Open MAGO Kit API/type reference. */
export type ModelsDevRefreshed = {
  id: EventID
  created: number
  metadata?: { [x: string]: any }
  type: "models-dev.refreshed"
  location?: LocationRef
  data: {}
}

/** CredentialUpdated — documented for Open MAGO Kit API/type reference. */
export type CredentialUpdated = {
  id: EventID
  created: number
  metadata?: { [x: string]: any }
  type: "credential.updated"
  location?: LocationRef
  data: { integrationID: IntegrationID; credentialID: CredentialID }
}

/** CredentialSwitched — documented for Open MAGO Kit API/type reference. */
export type CredentialSwitched = {
  id: EventID
  created: number
  metadata?: { [x: string]: any }
  type: "credential.switched"
  location?: LocationRef
  data: { integrationID: IntegrationID; credentialID: CredentialID | null }
}

/** IntegrationUpdated — documented for Open MAGO Kit API/type reference. */
export type IntegrationUpdated = {
  id: EventID
  created: number
  metadata?: { [x: string]: any }
  type: "integration.updated"
  location?: LocationRef
  data: {}
}

/** ProviderUpdated — documented for Open MAGO Kit API/type reference. */
export type ProviderUpdated = {
  id: EventID
  created: number
  metadata?: { [x: string]: any }
  type: "provider.updated"
  location?: LocationRef
  data: {}
}

/** ModelUpdated — documented for Open MAGO Kit API/type reference. */
export type ModelUpdated = {
  id: EventID
  created: number
  metadata?: { [x: string]: any }
  type: "model.updated"
  location?: LocationRef
  data: {}
}

/** AgentUpdated — documented for Open MAGO Kit API/type reference. */
export type AgentUpdated = {
  id: EventID
  created: number
  metadata?: { [x: string]: any }
  type: "agent.updated"
  location?: LocationRef
  data: {}
}

/** SessionUsageUpdated — documented for Open MAGO Kit API/type reference. */
export type SessionUsageUpdated = {
  id: EventID
  created: number
  metadata?: { [x: string]: any }
  type: "session.usage.updated"
  location?: LocationRef
  data: { sessionID: SessionID; cost: MoneyUSD; tokens: TokenUsageInfo }
}

/** SessionTextDelta — documented for Open MAGO Kit API/type reference. */
export type SessionTextDelta = {
  id: EventID
  created: number
  metadata?: { [x: string]: any }
  type: "session.text.delta"
  location?: LocationRef
  data: { sessionID: SessionID; assistantMessageID: SessionMessageID; ordinal: number; delta: string }
}

/** SessionReasoningDelta — documented for Open MAGO Kit API/type reference. */
export type SessionReasoningDelta = {
  id: EventID
  created: number
  metadata?: { [x: string]: any }
  type: "session.reasoning.delta"
  location?: LocationRef
  data: { sessionID: SessionID; assistantMessageID: SessionMessageID; ordinal: number; delta: string }
}

/** SessionToolInputDelta — documented for Open MAGO Kit API/type reference. */
export type SessionToolInputDelta = {
  id: EventID
  created: number
  metadata?: { [x: string]: any }
  type: "session.tool.input.delta"
  location?: LocationRef
  data: { sessionID: SessionID; assistantMessageID: SessionMessageID; id: string; delta: string }
}

/** SessionToolProgress — documented for Open MAGO Kit API/type reference. */
export type SessionToolProgress = {
  id: EventID
  created: number
  metadata?: { [x: string]: any }
  type: "session.tool.progress"
  location?: LocationRef
  data: { sessionID: SessionID; assistantMessageID: SessionMessageID; id: string; metadata: { [x: string]: JsonValue } }
}

/** SessionCompactionDelta — documented for Open MAGO Kit API/type reference. */
export type SessionCompactionDelta = {
  id: EventID
  created: number
  metadata?: { [x: string]: any }
  type: "session.compaction.delta"
  location?: LocationRef
  data: { sessionID: SessionID; text: string }
}

/** FilesystemChanged — documented for Open MAGO Kit API/type reference. */
export type FilesystemChanged = {
  id: EventID
  created: number
  metadata?: { [x: string]: any }
  type: "filesystem.changed"
  location?: LocationRef
  data: { file: string; event: "add" | "change" | "unlink" }
}

/** ReferenceUpdated — documented for Open MAGO Kit API/type reference. */
export type ReferenceUpdated = {
  id: EventID
  created: number
  metadata?: { [x: string]: any }
  type: "reference.updated"
  location?: LocationRef
  data: {}
}

/** PermissionAsked — documented for Open MAGO Kit API/type reference. */
export type PermissionAsked = {
  id: EventID
  created: number
  metadata?: { [x: string]: any }
  type: "permission.asked"
  location?: LocationRef
  data: {
    id: PermissionID
    sessionID: SessionID
    action: string
    resources: Array<string>
    save?: Array<string>
    metadata?: { [x: string]: any }
    source?: PermissionSource
    message?: string
  }
}

/** PermissionReplied — documented for Open MAGO Kit API/type reference. */
export type PermissionReplied = {
  id: EventID
  created: number
  metadata?: { [x: string]: any }
  type: "permission.replied"
  location?: LocationRef
  data: { sessionID: SessionID; requestID: PermissionID; reply: PermissionReply }
}

/** PluginUpdated — documented for Open MAGO Kit API/type reference. */
export type PluginUpdated = {
  id: EventID
  created: number
  metadata?: { [x: string]: any }
  type: "plugin.updated"
  location?: LocationRef
  data: {}
}

/** ProjectUpdated — documented for Open MAGO Kit API/type reference. */
export type ProjectUpdated = {
  id: EventID
  created: number
  metadata?: { [x: string]: any }
  type: "project.updated"
  location?: LocationRef
  data: {
    id: ProjectID
    canonical: AbsolutePath
    vcs?: ProjectVcs
    name?: string
    icon?: ProjectIcon
    commands?: ProjectCommands
    time: ProjectTime
    sandboxes: Array<string>
  }
}

/** WorktreeUpdated — documented for Open MAGO Kit API/type reference. */
export type WorktreeUpdated = {
  id: EventID
  created: number
  metadata?: { [x: string]: any }
  type: "worktree.updated"
  location?: LocationRef
  data: { projectID: ProjectID }
}

/** WorktreeResolved — documented for Open MAGO Kit API/type reference. */
export type WorktreeResolved = {
  id: EventID
  created: number
  metadata?: { [x: string]: any }
  type: "worktree.resolved"
  durable: { aggregateID: string; seq: EventSeq; version: 1 }
  location?: LocationRef
  data: { projectID: ProjectID; directory: AbsolutePath; previous: ProjectID; adopted?: Array<ProjectID> }
}

/** CommandUpdated — documented for Open MAGO Kit API/type reference. */
export type CommandUpdated = {
  id: EventID
  created: number
  metadata?: { [x: string]: any }
  type: "command.updated"
  location?: LocationRef
  data: {}
}

/** ConfigUpdated — documented for Open MAGO Kit API/type reference. */
export type ConfigUpdated = {
  id: EventID
  created: number
  metadata?: { [x: string]: any }
  type: "config.updated"
  location?: LocationRef
  data: {}
}

/** SkillUpdated — documented for Open MAGO Kit API/type reference. */
export type SkillUpdated = {
  id: EventID
  created: number
  metadata?: { [x: string]: any }
  type: "skill.updated"
  location?: LocationRef
  data: {}
}

/** PtyExited — documented for Open MAGO Kit API/type reference. */
export type PtyExited = {
  id: EventID
  created: number
  metadata?: { [x: string]: any }
  type: "pty.exited"
  location?: LocationRef
  data: { id: PtyID; exitCode: number }
}

/** PtyDeleted — documented for Open MAGO Kit API/type reference. */
export type PtyDeleted = {
  id: EventID
  created: number
  metadata?: { [x: string]: any }
  type: "pty.deleted"
  location?: LocationRef
  data: { id: PtyID }
}

/** PersistentPtyRemoved — documented for Open MAGO Kit API/type reference. */
export type PersistentPtyRemoved = {
  id: EventID
  created: number
  metadata?: { [x: string]: any }
  type: "persistent-pty.removed"
  location?: LocationRef
  data: { sessionID: SessionID; ptyID: PtyID }
}

/** ShellCreated — documented for Open MAGO Kit API/type reference. */
export type ShellCreated = {
  id: EventID
  created: number
  metadata?: { [x: string]: any }
  type: "shell.created"
  location?: LocationRef
  data: { info: ShellInfo }
}

/** ShellExited — documented for Open MAGO Kit API/type reference. */
export type ShellExited = {
  id: EventID
  created: number
  metadata?: { [x: string]: any }
  type: "shell.exited"
  location?: LocationRef
  data: { id: ShellID; exit?: number; status: "running" | "exited" | "timeout" | "killed" }
}

/** ShellDeleted — documented for Open MAGO Kit API/type reference. */
export type ShellDeleted = {
  id: EventID
  created: number
  metadata?: { [x: string]: any }
  type: "shell.deleted"
  location?: LocationRef
  data: { id: ShellID }
}

/** FormCancelled — documented for Open MAGO Kit API/type reference. */
export type FormCancelled = {
  id: EventID
  created: number
  metadata?: { [x: string]: any }
  type: "form.cancelled"
  location?: LocationRef
  data: { id: FormID; sessionID: string }
}

/** WebsearchUpdated — documented for Open MAGO Kit API/type reference. */
export type WebsearchUpdated = {
  id: EventID
  created: number
  metadata?: { [x: string]: any }
  type: "websearch.updated"
  location?: LocationRef
  data: {}
}

/** ExperimentalPushUpdated — documented for Open MAGO Kit API/type reference. */
export type ExperimentalPushUpdated = {
  id: EventID
  created: number
  metadata?: { [x: string]: any }
  type: "experimental.push.updated"
  location?: LocationRef
  data: {}
}

/** ArtifactUpdated — documented for Open MAGO Kit API/type reference. */
export type ArtifactUpdated = {
  id: EventID
  created: number
  metadata?: { [x: string]: any }
  type: "artifact.updated"
  location?: LocationRef
  data: {}
}

/** SessionStatusUpdated — documented for Open MAGO Kit API/type reference. */
export type SessionStatusUpdated = {
  id: EventID
  created: number
  metadata?: { [x: string]: any }
  type: "session.status"
  location?: LocationRef
  data: { sessionID: SessionID; status: SessionStatus }
}

/** SessionIdle — documented for Open MAGO Kit API/type reference. */
export type SessionIdle = {
  id: EventID
  created: number
  metadata?: { [x: string]: any }
  type: "session.idle"
  location?: LocationRef
  data: { sessionID: SessionID }
}

/** TuiPromptAppend — documented for Open MAGO Kit API/type reference. */
export type TuiPromptAppend = {
  id: EventID
  created: number
  metadata?: { [x: string]: any }
  type: "tui.prompt.append"
  location?: LocationRef
  data: { text: string }
}

/** TuiCommandExecute — documented for Open MAGO Kit API/type reference. */
export type TuiCommandExecute = {
  id: EventID
  created: number
  metadata?: { [x: string]: any }
  type: "tui.command.execute"
  location?: LocationRef
  data: {
    command:
      | "session.list"
      | "session.new"
      | "session.interrupt"
      | "session.background"
      | "session.compact"
      | "session.page.up"
      | "session.page.down"
      | "session.line.up"
      | "session.line.down"
      | "session.half.page.up"
      | "session.half.page.down"
      | "session.first"
      | "session.last"
      | "prompt.clear"
      | "prompt.submit"
      | "agent.cycle"
      | (string & {})
  }
}

/** TuiToastShow — documented for Open MAGO Kit API/type reference. */
export type TuiToastShow = {
  id: EventID
  created: number
  metadata?: { [x: string]: any }
  type: "tui.toast.show"
  location?: LocationRef
  data: {
    title?: string
    message: string
    variant: "info" | "success" | "warning" | "error"
    duration?: number | undefined
  }
}

/** TuiSessionSelect — documented for Open MAGO Kit API/type reference. */
export type TuiSessionSelect = {
  id: EventID
  created: number
  metadata?: { [x: string]: any }
  type: "tui.session.select"
  location?: LocationRef
  data: { sessionID: SessionID }
}

/** InstallationUpdated — documented for Open MAGO Kit API/type reference. */
export type InstallationUpdated = {
  id: EventID
  created: number
  metadata?: { [x: string]: any }
  type: "installation.updated"
  location?: LocationRef
  data: { version: string }
}

/** InstallationUpdateAvailable — documented for Open MAGO Kit API/type reference. */
export type InstallationUpdateAvailable = {
  id: EventID
  created: number
  metadata?: { [x: string]: any }
  type: "installation.update-available"
  location?: LocationRef
  data: { version: string }
}

/** VcsBranchUpdated — documented for Open MAGO Kit API/type reference. */
export type VcsBranchUpdated = {
  id: EventID
  created: number
  metadata?: { [x: string]: any }
  type: "vcs.branch.updated"
  location?: LocationRef
  data: { branch?: string }
}

/** McpStatusChanged — documented for Open MAGO Kit API/type reference. */
export type McpStatusChanged = {
  id: EventID
  created: number
  metadata?: { [x: string]: any }
  type: "mcp.status.changed"
  location?: LocationRef
  data: { server: string }
}

/** McpResourcesChanged — documented for Open MAGO Kit API/type reference. */
export type McpResourcesChanged = {
  id: EventID
  created: number
  metadata?: { [x: string]: any }
  type: "mcp.resources.changed"
  location?: LocationRef
  data: { server: string }
}

/** ExperimentalMcpEvent — documented for Open MAGO Kit API/type reference. */
export type ExperimentalMcpEvent = {
  id: EventID
  created: number
  metadata?: { [x: string]: any }
  type: "experimental.mcp.event"
  location?: LocationRef
  data: {
    id: string
    server: string
    name: string
    eventId: string
    timestamp: string
    data: JsonValue
    cursor: string | null
    truncated?: boolean | undefined
  }
}

/** ExperimentalSpaceResync — documented for Open MAGO Kit API/type reference. */
export type ExperimentalSpaceResync = {
  id: EventID
  created: number
  metadata?: { [x: string]: any }
  type: "experimental.space.resync"
  location?: LocationRef
  data: { space: SpaceName }
}

/** ExperimentalSpaceUpdated — documented for Open MAGO Kit API/type reference. */
export type ExperimentalSpaceUpdated = {
  id: EventID
  created: number
  metadata?: { [x: string]: any }
  type: "experimental.space.updated"
  location?: LocationRef
  data: { space: SpaceName; key: SpaceKey; value: SpaceValue; revision: SpaceRevision }
}

/** ExperimentalSpaceDeleted — documented for Open MAGO Kit API/type reference. */
export type ExperimentalSpaceDeleted = {
  id: EventID
  created: number
  metadata?: { [x: string]: any }
  type: "experimental.space.deleted"
  location?: LocationRef
  data: { space: SpaceName; key: SpaceKey; revision: SpaceRevision }
}

/** SessionToolSuccess — documented for Open MAGO Kit API/type reference. */
export type SessionToolSuccess = {
  id: EventID
  created: number
  metadata?: { [x: string]: any }
  type: "session.tool.success"
  durable: { aggregateID: string; seq: EventSeq; version: 2 }
  location?: LocationRef
  data: {
    sessionID: SessionID
    assistantMessageID: SessionMessageID
    id: string
    content: [ToolContent1, ...Array<ToolContent1>]
    metadata?: { [x: string]: JsonValue }
    executed: boolean
    native?: SessionMessageNative1
  }
}

/** SessionToolFailed — documented for Open MAGO Kit API/type reference. */
export type SessionToolFailed = {
  id: EventID
  created: number
  metadata?: { [x: string]: any }
  type: "session.tool.failed"
  durable: { aggregateID: string; seq: EventSeq; version: 2 }
  location?: LocationRef
  data: {
    sessionID: SessionID
    assistantMessageID: SessionMessageID
    id: string
    error: SessionStructuredError
    content?: [ToolContent1, ...Array<ToolContent1>]
    metadata?: { [x: string]: JsonValue }
    executed: boolean
    native?: SessionMessageNative1
  }
}

/** SessionMessageToolStateCompleted1 — documented for Open MAGO Kit API/type reference. */
export type SessionMessageToolStateCompleted1 = {
  status: "completed"
  input: { [x: string]: any }
  content: [ToolContent1, ...Array<ToolContent1>]
  metadata?: { [x: string]: JsonValue }
}

/** SessionMessageToolStateError1 — documented for Open MAGO Kit API/type reference. */
export type SessionMessageToolStateError1 = {
  status: "error"
  input: { [x: string]: any }
  error: SessionStructuredError
  content?: [ToolContent1, ...Array<ToolContent1>]
  metadata?: { [x: string]: JsonValue }
}

/** GenerateVideoCreateResponse — documented for Open MAGO Kit API/type reference. */
export type GenerateVideoCreateResponse = { data: GenerateVideoRunning }

/** GenerateVideoCompleted — documented for Open MAGO Kit API/type reference. */
export type GenerateVideoCompleted = { id: GenerateVideoID; status: "completed"; blobs: Array<BlobInfo> }

/** GenerateDecisionAnswer — documented for Open MAGO Kit API/type reference. */
export type GenerateDecisionAnswer =
  | GeneratePredicateAnswer
  | GenerateChoiceAnswer
  | GenerateScoreAnswer
  | GenerateErrorAnswer

/** VoiceModelsResponse — documented for Open MAGO Kit API/type reference. */
export type VoiceModelsResponse = { data: { models: Array<VoiceModel>; default?: string | undefined } }

/** VoiceSessionResponse — documented for Open MAGO Kit API/type reference. */
export type VoiceSessionResponse = { data: { transport: VoiceTransport } }

/** CredentialValue — documented for Open MAGO Kit API/type reference. */
export type CredentialValue = CredentialOAuth | CredentialKey | CredentialExternal

/** ConnectionInfo — documented for Open MAGO Kit API/type reference. */
export type ConnectionInfo = ConnectionCredentialInfo | ConnectionEnvInfo

/** PtyCreated — documented for Open MAGO Kit API/type reference. */
export type PtyCreated = {
  id: EventID
  created: number
  metadata?: { [x: string]: any }
  type: "pty.created"
  location?: LocationRef
  data: { info: Pty }
}

/** PtyUpdated — documented for Open MAGO Kit API/type reference. */
export type PtyUpdated = {
  id: EventID
  created: number
  metadata?: { [x: string]: any }
  type: "pty.updated"
  location?: LocationRef
  data: { info: Pty }
}

/** PersistentPtyAdded — documented for Open MAGO Kit API/type reference. */
export type PersistentPtyAdded = {
  id: EventID
  created: number
  metadata?: { [x: string]: any }
  type: "persistent-pty.added"
  location?: LocationRef
  data: { sessionID: SessionID; terminal: PersistentPtyInfo }
}

/** PersistentPtyUpdated — documented for Open MAGO Kit API/type reference. */
export type PersistentPtyUpdated = {
  id: EventID
  created: number
  metadata?: { [x: string]: any }
  type: "persistent-pty.updated"
  location?: LocationRef
  data: { sessionID: SessionID; terminal: PersistentPtyInfo }
}

/** PersistentPtySnapshot — documented for Open MAGO Kit API/type reference. */
export type PersistentPtySnapshot = {
  info: PersistentPtyInfo
  text: string
  checkpoint: string
  cursor: { x: number; y: number }
}

/** JobInfo — documented for Open MAGO Kit API/type reference. */
export type JobInfo = JobShell | JobSubagent | JobImage | JobVideo | JobCodeMode

/** FormField1 — documented for Open MAGO Kit API/type reference. */
export type FormField1 =
  | FormStringField1
  | FormNumberField1
  | FormIntegerField1
  | FormBooleanField1
  | FormMultiselectField1
  | FormExternalField

/** FormReplied — documented for Open MAGO Kit API/type reference. */
export type FormReplied = {
  id: EventID
  created: number
  metadata?: { [x: string]: any }
  type: "form.replied"
  location?: LocationRef
  data: { id: FormID; sessionID: string; answer: FormAnswer1 }
}

/** SpaceSnapshot — documented for Open MAGO Kit API/type reference. */
export type SpaceSnapshot = {
  type: "snapshot"
  space: SpaceName
  epoch: SpaceEpoch
  revision: SpaceRevision
  entries: Array<SpaceEntry>
  cursor: SpaceCursor
  next?: SpaceCursor
}

/** SpaceDelta — documented for Open MAGO Kit API/type reference. */
export type SpaceDelta = {
  type: "delta"
  space: SpaceName
  epoch: SpaceEpoch
  revision: SpaceRevision
  entries: Array<SpaceEntry>
  cursor: SpaceCursor
  next?: SpaceCursor
  deleted: Array<SpaceKey>
}

/** AutomationTrigger — documented for Open MAGO Kit API/type reference. */
export type AutomationTrigger =
  | AutomationTriggerAt
  | AutomationTriggerEvery
  | AutomationTriggerCron
  | AutomationTriggerEvent

/** ArtifactContent — documented for Open MAGO Kit API/type reference. */
export type ArtifactContent = { info: ArtifactInfo; files: { [x: string]: string } }

/** PushDevice — documented for Open MAGO Kit API/type reference. */
export type PushDevice = {
  id: PushDeviceID
  name: string
  platform: PushPlatform
  expiresAt: number
  settings: PushDeviceSettings
  paused: boolean
  sessions: { [x: string]: PushBell }
  time: { created: number; updated: number }
}

/** SessionInboxMove — documented for Open MAGO Kit API/type reference. */
export type SessionInboxMove = {
  id: SessionMessageID
  sessionID: SessionID
  time: { created: number }
  type: "move"
  delivery: SessionInboxDelivery
  payload: SessionInboxMovePayload
}

/** ReferenceInfo — documented for Open MAGO Kit API/type reference. */
export type ReferenceInfo = {
  name: string
  path: AbsolutePath
  description?: string
  hidden?: boolean
  source: ReferenceSource
}

/** SessionMessageCompaction — documented for Open MAGO Kit API/type reference. */
export type SessionMessageCompaction =
  | SessionMessageCompactionRunning
  | SessionMessageCompactionCompleted
  | SessionMessageCompactionFailed

/** SessionStatsInfo — documented for Open MAGO Kit API/type reference. */
export type SessionStatsInfo = {
  range: { from: number; to: number }
  sessions: number
  subagents: number
  prompts: number
  steps: number
  tokens: TokenUsageInfo
  cost: MoneyUSD
  tools: SessionStatsTools
  activeDays: number
  streak: number
  activity: Array<SessionStatsActivity>
  models: Array<SessionStatsModelUsage>
}

/** ProviderRequest — documented for Open MAGO Kit API/type reference. */
export type ProviderRequest = {
  settings: ProviderSettings
  headers: { [x: string]: string }
  body: { [x: string]: any }
}

/** ProviderInfo — documented for Open MAGO Kit API/type reference. */
export type ProviderInfo = {
  id: ProviderID
  canonical?: ProviderID
  integrationID?: IntegrationID
  name: string
  activation: "auto" | "enabled" | "disabled"
  package: string
  compatibility?: ProviderCompatibility
  settings?: ProviderSettings
  headers?: { [x: string]: string }
  body?: { [x: string]: any }
}

/** ModelInfo — documented for Open MAGO Kit API/type reference. */
export type ModelInfo = {
  id: string
  modelID: string
  providerID: ProviderID
  canonical?: ProviderID
  type?: ModelType
  family?: string
  name: string
  compatibility?: ModelCompatibility
  package?: string
  settings?: ModelSettings
  headers?: { [x: string]: string }
  body?: { [x: string]: any }
  capabilities: ModelCapabilities
  variants: Array<ModelVariant>
  experimental?: { speed?: ModelSpeed }
  time: { released: number }
  cost: Array<ModelCost>
  status: "alpha" | "beta" | "deprecated" | "active"
  enabled: boolean
  limit: { context: number; input?: number; output: number }
}

/** SessionInfo — documented for Open MAGO Kit API/type reference. */
export type SessionInfo = {
  id: SessionID
  parentID?: SessionID
  fork?: { sessionID: SessionID; boundary: SessionForkBoundary }
  projectID: ProjectID
  agent?: AgentID
  model?: ModelRef
  cost: MoneyUSD
  tokens: TokenUsageInfo
  outcome?: "succeeded" | "failed" | "interrupted"
  time: { created: number; updated: number; busy?: number; idle?: number; viewed?: number; archived?: number }
  title?: string
  subpath?: RelativePath
  metadata?: SessionMetadata
  permissions?: PermissionRuleset
  revert?: SessionRevert
  location: LocationPublicRef
}

/** SessionCreated — documented for Open MAGO Kit API/type reference. */
export type SessionCreated = {
  id: EventID
  created: number
  metadata?: { [x: string]: any }
  type: "session.created"
  durable: { aggregateID: string; seq: EventSeq; version: 1 }
  location?: LocationRef
  data: {
    sessionID: SessionID
    projectID: ProjectID
    location: LocationRef
    subpath?: RelativePath
    parentID?: SessionID
    slug: string
    title?: string
    agent?: AgentID
    model?: ModelRef
    metadata?: SessionMetadata
    permissions?: PermissionRuleset
    version: string
  }
}

/** SessionPermissions — documented for Open MAGO Kit API/type reference. */
export type SessionPermissions = {
  id: EventID
  created: number
  metadata?: { [x: string]: any }
  type: "session.permissions"
  durable: { aggregateID: string; seq: EventSeq; version: 1 }
  location?: LocationRef
  data: { sessionID: SessionID; permissions: PermissionRuleset }
}

/** ConfigEntry — documented for Open MAGO Kit API/type reference. */
export type ConfigEntry =
  | {
      type: "document"
      path?: AbsolutePath
      info: {
        $schema?: string
        shell?: string
        model?: string | { providerID: string; model: string; variant?: string }
        default_agent?: string
        update?: "disable" | "notify" | "auto"
        share?: "manual" | "auto" | "disabled"
        enterprise?: { url?: string }
        username?: string
        timezone?: string
        automations?: boolean
        permissions?: PermissionRuleset
        policies?: Array<{
          action:
            | "provider.use"
            | "tool.use"
            | "integration.connect"
            | "integration.use"
            | "mcp.use"
            | "skill.use"
            | "plugin.use"
            | "websearch.use"
          resource: string
          effect: "allow" | "deny"
        }>
        agents?: {
          [x: string]: {
            model?: string | { providerID: string; model: string; variant?: string }
            request?: { headers?: { [x: string]: string }; body?: { [x: string]: JsonValue } }
            system?: string
            description?: string
            mode?: "subagent" | "primary" | "all"
            hidden?: boolean
            color?: string
            steps?: number
            disabled?: boolean
            permissions?: PermissionRuleset
          }
        }
        snapshots?: boolean
        watcher?: { ignore?: Array<string> }
        formatter?:
          | boolean
          | {
              [x: string]: {
                disabled?: boolean
                command?: Array<string>
                environment?: { [x: string]: string }
                extensions?: Array<string>
              }
            }
        lsp?:
          | boolean
          | {
              [x: string]:
                | { disabled: true }
                | {
                    command: Array<string>
                    extensions?: Array<string>
                    disabled?: boolean
                    env?: { [x: string]: string }
                    initialization?: { [x: string]: JsonValue }
                  }
            }
        media?: {
          image?: { auto_resize?: boolean; max_width?: number; max_height?: number; max_base64_bytes?: number }
        }
        tool_output?: { max_lines?: number; max_bytes?: number }
        mcp?: {
          timeout?: { startup?: number; catalog?: number; execution?: number }
          servers?: {
            [x: string]:
              | {
                  type: "local"
                  command: Array<string>
                  cwd?: string
                  environment?: { [x: string]: string }
                  disabled?: boolean
                  codemode?: boolean
                  timeout?: { startup?: number; catalog?: number; execution?: number }
                  protocol?: McpProtocol
                  pool?: boolean
                }
              | {
                  type: "remote"
                  url: string
                  headers?: { [x: string]: string }
                  oauth?:
                    | {
                        client_id?: string
                        client_secret?: string
                        scope?: string
                        callback_port?: number
                        redirect_uri?: string
                        auth_server_metadata_url?: string
                      }
                    | false
                  disabled?: boolean
                  codemode?: boolean
                  timeout?: { startup?: number; catalog?: number; execution?: number }
                  protocol?: McpProtocol
                  pool?: boolean
                }
          }
        }
        compaction?: {
          auto?: boolean
          background?: boolean
          keep?: { tokens?: number }
          buffer?: ConfigCompactionPercent | number
        }
        skills?: Array<string>
        commands?: {
          [x: string]: {
            template: string
            description?: string
            agent?: string
            model?: string | { providerID: string; model: string; variant?: string }
            subagent?: boolean
            subtask?: boolean
          }
        }
        instructions?: Array<string>
        references?: {
          [x: string]:
            | string
            | { repository: string; branch?: string; description?: string; hidden?: boolean }
            | { path: string; description?: string; hidden?: boolean }
        }
        websearch?: false | { provider: "random" | WebSearchID }
        plugins?: Array<string | { package: string; options?: { [x: string]: JsonValue } }>
        worktree?: ConfigWorktree
        warming?: boolean | { prompt?: string; interval?: "auto" | (string & {}); duration?: string }
        providers?: {
          [x: string]: {
            canonical?: ProviderID
            name?: string
            env?: Array<string>
            package?: string
            compatibility?: ProviderCompatibility
            settings?: ConfigProviderSettings
            headers?: { [x: string]: string }
            body?: { [x: string]: JsonValue }
            models?: {
              [x: string]: {
                modelID?: string
                type?: ModelType
                family?: string
                name?: string
                releaseDate?: string
                compatibility?: ModelCompatibility
                package?: string
                settings?: ConfigModelSettings
                headers?: { [x: string]: string }
                body?: { [x: string]: JsonValue }
                capabilities?: ConfigModelCapabilities
                variants?: Array<{
                  id: string
                  settings?: ConfigModelVariantSettings
                  headers?: { [x: string]: string }
                  body?: { [x: string]: JsonValue }
                }>
                cost?:
                  | {
                      tier?: { type: "context"; size: number }
                      input: MoneyUSDPerMillionTokens
                      output: MoneyUSDPerMillionTokens
                      cache?: { read?: MoneyUSDPerMillionTokens; write?: MoneyUSDPerMillionTokens }
                    }
                  | Array<{
                      tier?: { type: "context"; size: number }
                      input: MoneyUSDPerMillionTokens
                      output: MoneyUSDPerMillionTokens
                      cache?: { read?: MoneyUSDPerMillionTokens; write?: MoneyUSDPerMillionTokens }
                    }>
                disabled?: boolean
                limit?: { context?: number; input?: number; output?: number }
              }
            }
          }
        }
        experimental?: {
          portable_shell_scanner?: boolean
          codemode_vm?: boolean
          all_flags?: boolean
          todo?: boolean
          media_blob?: boolean
          artifacts?: boolean
          console_watches?: boolean
          recommended_api?: boolean
          full_codemode?: boolean
          codemode_agents?: boolean
          machines?: boolean
          home_memory?: boolean
          project_overlay?: boolean
          opencode_api?: boolean
          mcp_skills?: boolean
          compaction_jobs?: boolean
          sqlite_fts?: boolean
          browser_stream_tunnel?: boolean
          video_generate?: boolean | { model?: string | { providerID: string; model: string; variant?: string } }
          part_rows?: boolean
          image_generate?: boolean | { model?: string | { providerID: string; model: string; variant?: string } }
          subagent_depth?: number
          location_idle_timeout?: string | false
          policies?: Array<{
            action:
              | "provider.use"
              | "tool.use"
              | "integration.connect"
              | "integration.use"
              | "mcp.use"
              | "skill.use"
              | "plugin.use"
              | "websearch.use"
            resource: string
            effect: "allow" | "deny"
          }>
        }
      }
    }
  | { type: "directory"; path: AbsolutePath }

/** AutomationAction — documented for Open MAGO Kit API/type reference. */
export type AutomationAction = AutomationActionPrompt | AutomationActionCode | AutomationActionShell

/** UsageLimitsInfo — documented for Open MAGO Kit API/type reference. */
export type UsageLimitsInfo = {
  workspace: { id: string; name?: string; usageURL: string }
  go?: UsageLimitsGo
  budgets: Array<UsageLimitsBudget>
}

/** GenerateImageResponse — documented for Open MAGO Kit API/type reference. */
export type GenerateImageResponse = { data: GenerateImageResult }

/** SessionInboxUser — documented for Open MAGO Kit API/type reference. */
export type SessionInboxUser = {
  id: SessionMessageID
  sessionID: SessionID
  time: { created: number }
  type: "user"
  payload: SessionInboxUserPayload
  delivery: SessionInboxDelivery
}

/** SessionMessageAssistantTool — documented for Open MAGO Kit API/type reference. */
export type SessionMessageAssistantTool = {
  type: "tool"
  id: string
  name: string
  executed?: boolean
  native?: SessionMessageNative
  state:
    | SessionMessageToolStateStreaming
    | SessionMessageToolStateRunning
    | SessionMessageToolStateCompleted
    | SessionMessageToolStateError
  time: { created: number; ran?: number; completed?: number }
}

/** FormFields — documented for Open MAGO Kit API/type reference. */
export type FormFields = [FormField, ...Array<FormField>]

/** SessionInboxItem — documented for Open MAGO Kit API/type reference. */
export type SessionInboxItem =
  | { type: "user"; payload: SessionInboxUserPayload1; delivery: SessionInboxDelivery }
  | { type: "synthetic"; payload: SessionInboxSyntheticPayload1; delivery: SessionInboxDelivery }
  | { type: "compaction"; payload: SessionInboxCompactionPayload; delivery: SessionInboxDelivery }
  | { type: "move"; payload: SessionInboxMovePayload1; delivery: SessionInboxDelivery }

/** SessionMessageAssistantTool1 — documented for Open MAGO Kit API/type reference. */
export type SessionMessageAssistantTool1 = {
  type: "tool"
  id: string
  name: string
  executed?: boolean
  native?: SessionMessageNative1
  state:
    | SessionMessageToolStateStreaming
    | SessionMessageToolStateRunning1
    | SessionMessageToolStateCompleted1
    | SessionMessageToolStateError1
  time: { created: number; ran?: number; completed?: number }
}

/** GenerateVideoJob — documented for Open MAGO Kit API/type reference. */
export type GenerateVideoJob = GenerateVideoRunning | GenerateVideoCompleted | GenerateVideoError

/** GenerateDecisionResult — documented for Open MAGO Kit API/type reference. */
export type GenerateDecisionResult = {
  answers: Array<GenerateDecisionAnswer>
  cost?: MoneyUSD
  tokens?: GenerateUsage
  native?: GenerateNative
}

/** CredentialEntry — documented for Open MAGO Kit API/type reference. */
export type CredentialEntry = {
  id: CredentialID
  integrationID: IntegrationID
  label: string
  active: boolean
  value: CredentialValue
}

/** ExperimentalJobUpdated — documented for Open MAGO Kit API/type reference. */
export type ExperimentalJobUpdated = {
  id: EventID
  created: number
  metadata?: { [x: string]: any }
  type: "experimental.job.updated"
  location?: LocationRef
  data: { info: JobInfo }
}

/** FormFields1 — documented for Open MAGO Kit API/type reference. */
export type FormFields1 = [FormField1, ...Array<FormField1>]

/** SpacePage — documented for Open MAGO Kit API/type reference. */
export type SpacePage = SpaceSnapshot | SpaceDelta

/** PushInfo — documented for Open MAGO Kit API/type reference. */
export type PushInfo = { settings: PushSettings; devices: Array<PushDevice>; sessions: { [x: string]: PushBell } }

/** AgentInfo — documented for Open MAGO Kit API/type reference. */
export type AgentInfo = {
  id: AgentID
  name: string
  model?: ModelRef
  request: ProviderRequest
  system?: string
  instructions?: string | { selected: string; unselected: string }
  description?: string
  mode: "subagent" | "primary" | "all"
  hidden: boolean
  color?: AgentColor
  steps?: number
  permissions: PermissionRuleset
}

/** SessionsResponse — documented for Open MAGO Kit API/type reference. */
export type SessionsResponse = {
  data: Array<SessionInfo>
  cursor: { previous?: SessionsCursor | null; next?: SessionsCursor | null }
}

/** AutomationInfo — documented for Open MAGO Kit API/type reference. */
export type AutomationInfo = {
  id: AutomationID
  name: string
  projectID: ProjectID
  sessionID?: SessionID
  directory: string
  trigger: AutomationTrigger
  tz: string
  action: AutomationAction
  expires?: number
  status: AutomationStatus
  nextDueAt?: number
  runCount: number
  lastRunAt?: number
  lastOutcome?: AutomationOutcome
  lastOutput?: string
  state?: JsonValue
  time: { created: number; updated: number }
}

/** SessionInboxInfo — documented for Open MAGO Kit API/type reference. */
export type SessionInboxInfo = SessionInboxUser | SessionInboxSynthetic | SessionInboxCompaction | SessionInboxMove

/** SessionMessageAssistant — documented for Open MAGO Kit API/type reference. */
export type SessionMessageAssistant = {
  id: SessionMessageID
  metadata?: { [x: string]: JsonValue }
  time: { created: number; firstToken?: number; streamed?: number; completed?: number }
  type: "assistant"
  agent: AgentID
  model: ModelRef
  content: Array<SessionMessageAssistantText | SessionMessageAssistantReasoning | SessionMessageAssistantTool>
  snapshot?: { start?: SnapshotID; end?: SnapshotID; files?: Array<RelativePath> }
  finish?: "stop" | "length" | "tool-calls" | "content-filter" | "error" | "unknown"
  rawFinish?: string
  native?: SessionMessageNative
  cost?: MoneyUSD
  tokens?: TokenUsageInfo
  error?: SessionStructuredError
  retry?: SessionMessageAssistantRetry
}

/** FormInfo — documented for Open MAGO Kit API/type reference. */
export type FormInfo = { id: FormID; sessionID: string; title: string; metadata?: FormMetadata; fields: FormFields }

/** FormDetail — documented for Open MAGO Kit API/type reference. */
export type FormDetail = {
  id: FormID
  sessionID: string
  title: string
  metadata?: FormMetadata
  fields: FormFields
  state: FormState
}

/** IntegrationOAuthMethod — documented for Open MAGO Kit API/type reference. */
export type IntegrationOAuthMethod = { id: IntegrationMethodID; type: "oauth"; label: string; form?: FormFields }

/** IntegrationKeyMethod — documented for Open MAGO Kit API/type reference. */
export type IntegrationKeyMethod = { type: "key"; label?: string; form?: FormFields }

/** IntegrationExternalMethod — documented for Open MAGO Kit API/type reference. */
export type IntegrationExternalMethod = { id: IntegrationMethodID; type: "external"; label: string; form?: FormFields }

/** SessionInboxEnqueued — documented for Open MAGO Kit API/type reference. */
export type SessionInboxEnqueued = {
  id: EventID
  created: number
  metadata?: { [x: string]: any }
  type: "session.inbox.enqueued"
  durable: { aggregateID: string; seq: EventSeq; version: 1 }
  location?: LocationRef
  data: { sessionID: SessionID; inboxID: SessionMessageID; item: SessionInboxItem }
}

/** SessionMessageAssistantContentEncoded — documented for Open MAGO Kit API/type reference. */
export type SessionMessageAssistantContentEncoded =
  | SessionMessageAssistantText1
  | SessionMessageAssistantReasoning1
  | SessionMessageAssistantTool1

/** GenerateVideoGetResponse — documented for Open MAGO Kit API/type reference. */
export type GenerateVideoGetResponse = { data: GenerateVideoJob }

/** GenerateDecisionsResponse — documented for Open MAGO Kit API/type reference. */
export type GenerateDecisionsResponse = { data: GenerateDecisionResult }

/** FormInfo1 — documented for Open MAGO Kit API/type reference. */
export type FormInfo1 = { id: FormID; sessionID: string; title: string; metadata?: FormMetadata1; fields: FormFields1 }

/** SessionMessageInfo — documented for Open MAGO Kit API/type reference. */
export type SessionMessageInfo =
  | SessionMessageAgentSelected
  | SessionMessageModelSelected
  | SessionMessageLocationSwitched
  | SessionMessageUser
  | SessionMessageSynthetic
  | SessionMessageSystem
  | SessionMessageSkill
  | SessionMessageShell
  | SessionMessageAssistant
  | SessionMessageCompaction
  | SessionMessageIdle

/** IntegrationMethod — documented for Open MAGO Kit API/type reference. */
export type IntegrationMethod =
  | IntegrationOAuthMethod
  | IntegrationCommandMethod
  | IntegrationKeyMethod
  | IntegrationExternalMethod
  | IntegrationEnvMethod

/** SessionMessageContentUpdated — documented for Open MAGO Kit API/type reference. */
export type SessionMessageContentUpdated = {
  id: EventID
  created: number
  metadata?: { [x: string]: any }
  type: "session.message.content.updated"
  durable: { aggregateID: string; seq: EventSeq; version: 1 }
  location?: LocationRef
  data: { sessionID: SessionID; messageID: SessionMessageID; content: Array<SessionMessageAssistantContentEncoded> }
}

/** FormCreated — documented for Open MAGO Kit API/type reference. */
export type FormCreated = {
  id: EventID
  created: number
  metadata?: { [x: string]: any }
  type: "form.created"
  location?: LocationRef
  data: { form: FormInfo1 }
}

/** SessionTransferData — documented for Open MAGO Kit API/type reference. */
export type SessionTransferData = { info: SessionInfo; messages: Array<SessionMessageInfo> }

/** SessionMessagesResponse — documented for Open MAGO Kit API/type reference. */
export type SessionMessagesResponse = {
  data: Array<SessionMessageInfo>
  cursor: { previous?: string | null; next?: string | null }
}

/** IntegrationInfo — documented for Open MAGO Kit API/type reference. */
export type IntegrationInfo = {
  id: IntegrationID
  name: string
  metadata?: { [x: string]: any }
  methods: Array<IntegrationMethod>
  connections: Array<ConnectionInfo>
}

/** SessionEventDurable — documented for Open MAGO Kit API/type reference. */
export type SessionEventDurable =
  | SessionCreated
  | SessionAgentSelected
  | SessionModelSelected
  | SessionMoved
  | SessionRenamed
  | SessionMetadataUpdated
  | SessionPermissions
  | SessionViewed
  | SessionArchived
  | SessionUnarchived
  | SessionDeleted
  | SessionForked
  | SessionInboxDelivered
  | SessionInboxEnqueued
  | SessionInboxCancelled
  | SessionInboxDeliveryChanged
  | SessionExecutionStarted
  | SessionExecutionSucceeded
  | SessionExecutionFailed
  | SessionExecutionInterrupted
  | SessionInstructionsUpdated
  | SessionSynthetic
  | SessionSkillActivated
  | SessionShellStarted
  | SessionShellEnded
  | SessionStepStarted
  | SessionStepFirstToken
  | SessionStepStreamed
  | SessionStepEnded
  | SessionStepFailed
  | SessionTextStarted
  | SessionTextEnded
  | SessionReasoningStarted
  | SessionReasoningEnded
  | SessionToolInputStarted
  | SessionToolInputEnded
  | SessionToolCalled
  | SessionToolSuccess
  | SessionToolFailed
  | SessionRetryScheduled
  | SessionCompactionStarted
  | SessionCompactionEnded
  | SessionCompactionFailed
  | SessionRevertStaged
  | SessionRevertCleared
  | SessionRevertCommitted
  | SessionUsageRecorded
  | SessionMessageContentUpdated

/** V2Event — documented for Open MAGO Kit API/type reference. */
export type V2Event =
  | LocationShutdown
  | ModelsDevRefreshed
  | CredentialUpdated
  | CredentialSwitched
  | IntegrationUpdated
  | ProviderUpdated
  | ModelUpdated
  | AgentUpdated
  | SessionCreated
  | SessionAgentSelected
  | SessionModelSelected
  | SessionMoved
  | SessionRenamed
  | SessionMetadataUpdated
  | SessionPermissions
  | SessionViewed
  | SessionArchived
  | SessionUnarchived
  | SessionUsageUpdated
  | SessionDeleted
  | SessionForked
  | SessionInboxDelivered
  | SessionInboxEnqueued
  | SessionInboxCancelled
  | SessionInboxDeliveryChanged
  | SessionExecutionStarted
  | SessionExecutionSucceeded
  | SessionExecutionFailed
  | SessionExecutionInterrupted
  | SessionInstructionsUpdated
  | SessionSynthetic
  | SessionSkillActivated
  | SessionShellStarted
  | SessionShellEnded
  | SessionStepStarted
  | SessionStepFirstToken
  | SessionStepStreamed
  | SessionStepEnded
  | SessionStepFailed
  | SessionTextStarted
  | SessionTextDelta
  | SessionTextEnded
  | SessionReasoningStarted
  | SessionReasoningDelta
  | SessionReasoningEnded
  | SessionToolInputStarted
  | SessionToolInputDelta
  | SessionToolInputEnded
  | SessionToolCalled
  | SessionToolProgress
  | SessionToolSuccess
  | SessionToolFailed
  | SessionRetryScheduled
  | SessionCompactionStarted
  | SessionCompactionDelta
  | SessionCompactionEnded
  | SessionCompactionFailed
  | SessionRevertStaged
  | SessionRevertCleared
  | SessionRevertCommitted
  | FilesystemChanged
  | ReferenceUpdated
  | PermissionAsked
  | PermissionReplied
  | PluginUpdated
  | ProjectUpdated
  | WorktreeUpdated
  | WorktreeResolved
  | CommandUpdated
  | ConfigUpdated
  | SkillUpdated
  | PtyCreated
  | PtyUpdated
  | PtyExited
  | PtyDeleted
  | PersistentPtyAdded
  | PersistentPtyRemoved
  | PersistentPtyUpdated
  | ShellCreated
  | ShellExited
  | ShellDeleted
  | ExperimentalJobUpdated
  | FormCreated
  | FormReplied
  | FormCancelled
  | WebsearchUpdated
  | ExperimentalPushUpdated
  | ArtifactUpdated
  | SessionStatusUpdated
  | SessionIdle
  | TuiPromptAppend
  | TuiCommandExecute
  | TuiToastShow
  | TuiSessionSelect
  | InstallationUpdated
  | InstallationUpdateAvailable
  | VcsBranchUpdated
  | McpStatusChanged
  | McpResourcesChanged
  | ExperimentalMcpEvent
  | ExperimentalSpaceResync
  | ExperimentalSpaceUpdated
  | ExperimentalSpaceDeleted
  | V2EventRpc
  | V2EventServerConnected

/** SessionLogItem — documented for Open MAGO Kit API/type reference. */
export type SessionLogItem = SessionEventDurable | EventLogSynced

/** InvalidRequestError — documented for Open MAGO Kit API/type reference. */
export type InvalidRequestError = {
  readonly _tag: "InvalidRequestError"
  readonly message: string
  readonly kind?: string | undefined
  readonly field?: string | undefined
}
/** isInvalidRequestError — documented for Open MAGO Kit API/type reference. */
export const isInvalidRequestError = (value: unknown): value is InvalidRequestError =>
  typeof value === "object" && value !== null && "_tag" in value && value["_tag"] === "InvalidRequestError"

/** UnauthorizedError — documented for Open MAGO Kit API/type reference. */
export type UnauthorizedError = { readonly _tag: "UnauthorizedError"; readonly message: string }
/** isUnauthorizedError — documented for Open MAGO Kit API/type reference. */
export const isUnauthorizedError = (value: unknown): value is UnauthorizedError =>
  typeof value === "object" && value !== null && "_tag" in value && value["_tag"] === "UnauthorizedError"

/** LocationNotFoundError — documented for Open MAGO Kit API/type reference. */
export type LocationNotFoundError = {
  readonly _tag: "LocationNotFoundError"
  readonly location: { readonly directory: string }
  readonly message: string
}
/** isLocationNotFoundError — documented for Open MAGO Kit API/type reference. */
export const isLocationNotFoundError = (value: unknown): value is LocationNotFoundError =>
  typeof value === "object" && value !== null && "_tag" in value && value["_tag"] === "LocationNotFoundError"

/** ServiceUnavailableError — documented for Open MAGO Kit API/type reference. */
export type ServiceUnavailableError = {
  readonly _tag: "ServiceUnavailableError"
  readonly message: string
  readonly service?: string | undefined
}
/** isServiceUnavailableError — documented for Open MAGO Kit API/type reference. */
export const isServiceUnavailableError = (value: unknown): value is ServiceUnavailableError =>
  typeof value === "object" && value !== null && "_tag" in value && value["_tag"] === "ServiceUnavailableError"

/** AgentNotFoundError — documented for Open MAGO Kit API/type reference. */
export type AgentNotFoundError = {
  readonly _tag: "AgentNotFoundError"
  readonly agentID: string
  readonly message: string
}
/** isAgentNotFoundError — documented for Open MAGO Kit API/type reference. */
export const isAgentNotFoundError = (value: unknown): value is AgentNotFoundError =>
  typeof value === "object" && value !== null && "_tag" in value && value["_tag"] === "AgentNotFoundError"

/** PluginNotFoundError — documented for Open MAGO Kit API/type reference. */
export type PluginNotFoundError = {
  readonly _tag: "PluginNotFoundError"
  readonly pluginID: string
  readonly message: string
}
/** isPluginNotFoundError — documented for Open MAGO Kit API/type reference. */
export const isPluginNotFoundError = (value: unknown): value is PluginNotFoundError =>
  typeof value === "object" && value !== null && "_tag" in value && value["_tag"] === "PluginNotFoundError"

/** InvalidCursorError — documented for Open MAGO Kit API/type reference. */
export type InvalidCursorError = { readonly _tag: "InvalidCursorError"; readonly message: string }
/** isInvalidCursorError — documented for Open MAGO Kit API/type reference. */
export const isInvalidCursorError = (value: unknown): value is InvalidCursorError =>
  typeof value === "object" && value !== null && "_tag" in value && value["_tag"] === "InvalidCursorError"

/** SessionNotFoundError — documented for Open MAGO Kit API/type reference. */
export type SessionNotFoundError = {
  readonly _tag: "SessionNotFoundError"
  readonly sessionID: string
  readonly message: string
}
/** isSessionNotFoundError — documented for Open MAGO Kit API/type reference. */
export const isSessionNotFoundError = (value: unknown): value is SessionNotFoundError =>
  typeof value === "object" && value !== null && "_tag" in value && value["_tag"] === "SessionNotFoundError"

/** MessageNotFoundError — documented for Open MAGO Kit API/type reference. */
export type MessageNotFoundError = {
  readonly _tag: "MessageNotFoundError"
  readonly sessionID: string
  readonly messageID: string
  readonly message: string
}
/** isMessageNotFoundError — documented for Open MAGO Kit API/type reference. */
export const isMessageNotFoundError = (value: unknown): value is MessageNotFoundError =>
  typeof value === "object" && value !== null && "_tag" in value && value["_tag"] === "MessageNotFoundError"

/** ConflictError — documented for Open MAGO Kit API/type reference. */
export type ConflictError = {
  readonly _tag: "ConflictError"
  readonly message: string
  readonly resource?: string | undefined
}
/** isConflictError — documented for Open MAGO Kit API/type reference. */
export const isConflictError = (value: unknown): value is ConflictError =>
  typeof value === "object" && value !== null && "_tag" in value && value["_tag"] === "ConflictError"

/** SkillLoadError — documented for Open MAGO Kit API/type reference. */
export type SkillLoadError = { readonly _tag: "SkillLoadError"; readonly skill: string; readonly message: string }
/** isSkillLoadError — documented for Open MAGO Kit API/type reference. */
export const isSkillLoadError = (value: unknown): value is SkillLoadError =>
  typeof value === "object" && value !== null && "_tag" in value && value["_tag"] === "SkillLoadError"

/** CommandNotFoundError — documented for Open MAGO Kit API/type reference. */
export type CommandNotFoundError = {
  readonly _tag: "CommandNotFoundError"
  readonly command: string
  readonly message: string
}
/** isCommandNotFoundError — documented for Open MAGO Kit API/type reference. */
export const isCommandNotFoundError = (value: unknown): value is CommandNotFoundError =>
  typeof value === "object" && value !== null && "_tag" in value && value["_tag"] === "CommandNotFoundError"

/** CommandExecutionError — documented for Open MAGO Kit API/type reference. */
export type CommandExecutionError = {
  readonly _tag: "CommandExecutionError"
  readonly command: string
  readonly message: string
}
/** isCommandExecutionError — documented for Open MAGO Kit API/type reference. */
export const isCommandExecutionError = (value: unknown): value is CommandExecutionError =>
  typeof value === "object" && value !== null && "_tag" in value && value["_tag"] === "CommandExecutionError"

/** SessionBusyError — documented for Open MAGO Kit API/type reference. */
export type SessionBusyError = {
  readonly _tag: "SessionBusyError"
  readonly sessionID: string
  readonly message: string
}
/** isSessionBusyError — documented for Open MAGO Kit API/type reference. */
export const isSessionBusyError = (value: unknown): value is SessionBusyError =>
  typeof value === "object" && value !== null && "_tag" in value && value["_tag"] === "SessionBusyError"

/** UnknownError — documented for Open MAGO Kit API/type reference. */
export type UnknownError = {
  readonly _tag: "UnknownError"
  readonly message: string
  readonly ref?: string | undefined
}
/** isUnknownError — documented for Open MAGO Kit API/type reference. */
export const isUnknownError = (value: unknown): value is UnknownError =>
  typeof value === "object" && value !== null && "_tag" in value && value["_tag"] === "UnknownError"

/** FormNotFoundError — documented for Open MAGO Kit API/type reference. */
export type FormNotFoundError = { readonly _tag: "FormNotFoundError"; readonly id: string; readonly message: string }
/** isFormNotFoundError — documented for Open MAGO Kit API/type reference. */
export const isFormNotFoundError = (value: unknown): value is FormNotFoundError =>
  typeof value === "object" && value !== null && "_tag" in value && value["_tag"] === "FormNotFoundError"

/** FormInvalidAnswerError — documented for Open MAGO Kit API/type reference. */
export type FormInvalidAnswerError = {
  readonly _tag: "FormInvalidAnswerError"
  readonly id: string
  readonly message: string
}
/** isFormInvalidAnswerError — documented for Open MAGO Kit API/type reference. */
export const isFormInvalidAnswerError = (value: unknown): value is FormInvalidAnswerError =>
  typeof value === "object" && value !== null && "_tag" in value && value["_tag"] === "FormInvalidAnswerError"

/** FormAlreadySettledError — documented for Open MAGO Kit API/type reference. */
export type FormAlreadySettledError = {
  readonly _tag: "FormAlreadySettledError"
  readonly id: string
  readonly message: string
}
/** isFormAlreadySettledError — documented for Open MAGO Kit API/type reference. */
export const isFormAlreadySettledError = (value: unknown): value is FormAlreadySettledError =>
  typeof value === "object" && value !== null && "_tag" in value && value["_tag"] === "FormAlreadySettledError"

/** SkillNotFoundError — documented for Open MAGO Kit API/type reference. */
export type SkillNotFoundError = {
  readonly _tag: "SkillNotFoundError"
  readonly skill: string
  readonly message: string
}
/** isSkillNotFoundError — documented for Open MAGO Kit API/type reference. */
export const isSkillNotFoundError = (value: unknown): value is SkillNotFoundError =>
  typeof value === "object" && value !== null && "_tag" in value && value["_tag"] === "SkillNotFoundError"

/** InstructionEntryValueTooLargeError — documented for Open MAGO Kit API/type reference. */
export type InstructionEntryValueTooLargeError = {
  readonly _tag: "InstructionEntryValueTooLargeError"
  readonly actualBytes: number
  readonly maxBytes: number
  readonly message: string
}
/** isInstructionEntryValueTooLargeError — documented for Open MAGO Kit API/type reference. */
export const isInstructionEntryValueTooLargeError = (value: unknown): value is InstructionEntryValueTooLargeError =>
  typeof value === "object" &&
  value !== null &&
  "_tag" in value &&
  value["_tag"] === "InstructionEntryValueTooLargeError"

/** ProviderNotFoundError — documented for Open MAGO Kit API/type reference. */
export type ProviderNotFoundError = {
  readonly _tag: "ProviderNotFoundError"
  readonly providerID: string
  readonly message: string
}
/** isProviderNotFoundError — documented for Open MAGO Kit API/type reference. */
export const isProviderNotFoundError = (value: unknown): value is ProviderNotFoundError =>
  typeof value === "object" && value !== null && "_tag" in value && value["_tag"] === "ProviderNotFoundError"

/** ModelNotFoundError — documented for Open MAGO Kit API/type reference. */
export type ModelNotFoundError = {
  readonly _tag: "ModelNotFoundError"
  readonly providerID: string
  readonly modelID: string
  readonly message: string
}
/** isModelNotFoundError — documented for Open MAGO Kit API/type reference. */
export const isModelNotFoundError = (value: unknown): value is ModelNotFoundError =>
  typeof value === "object" && value !== null && "_tag" in value && value["_tag"] === "ModelNotFoundError"

/** UnsupportedModelError — documented for Open MAGO Kit API/type reference. */
export type UnsupportedModelError = {
  readonly _tag: "UnsupportedModelError"
  readonly providerID: string
  readonly modelID: string
  readonly capability: string
  readonly message: string
}
/** isUnsupportedModelError — documented for Open MAGO Kit API/type reference. */
export const isUnsupportedModelError = (value: unknown): value is UnsupportedModelError =>
  typeof value === "object" && value !== null && "_tag" in value && value["_tag"] === "UnsupportedModelError"

/** ProviderRequestError — documented for Open MAGO Kit API/type reference. */
export type ProviderRequestError = {
  readonly _tag: "ProviderRequestError"
  readonly providerID: string
  readonly reason: "authentication" | "rate_limit" | "content_filter" | "invalid_request" | "overloaded" | "provider"
  readonly message: string
  readonly status?: number | undefined
  readonly retryAfterMs?: number | undefined
}
/** isProviderRequestError — documented for Open MAGO Kit API/type reference. */
export const isProviderRequestError = (value: unknown): value is ProviderRequestError =>
  typeof value === "object" && value !== null && "_tag" in value && value["_tag"] === "ProviderRequestError"

/** VideoNotFoundError — documented for Open MAGO Kit API/type reference. */
export type VideoNotFoundError = {
  readonly _tag: "VideoNotFoundError"
  readonly videoID: string
  readonly message: string
}
/** isVideoNotFoundError — documented for Open MAGO Kit API/type reference. */
export const isVideoNotFoundError = (value: unknown): value is VideoNotFoundError =>
  typeof value === "object" && value !== null && "_tag" in value && value["_tag"] === "VideoNotFoundError"

/** IntegrationNotFoundError — documented for Open MAGO Kit API/type reference. */
export type IntegrationNotFoundError = {
  readonly _tag: "IntegrationNotFoundError"
  readonly integrationID: string
  readonly message: string
}
/** isIntegrationNotFoundError — documented for Open MAGO Kit API/type reference. */
export const isIntegrationNotFoundError = (value: unknown): value is IntegrationNotFoundError =>
  typeof value === "object" && value !== null && "_tag" in value && value["_tag"] === "IntegrationNotFoundError"

/** IntegrationAttemptNotFoundError — documented for Open MAGO Kit API/type reference. */
export type IntegrationAttemptNotFoundError = {
  readonly _tag: "IntegrationAttemptNotFoundError"
  readonly integrationID: string
  readonly attemptID: string
  readonly message: string
}
/** isIntegrationAttemptNotFoundError — documented for Open MAGO Kit API/type reference. */
export const isIntegrationAttemptNotFoundError = (value: unknown): value is IntegrationAttemptNotFoundError =>
  typeof value === "object" && value !== null && "_tag" in value && value["_tag"] === "IntegrationAttemptNotFoundError"

/** IntegrationMethodNotFoundError — documented for Open MAGO Kit API/type reference. */
export type IntegrationMethodNotFoundError = {
  readonly _tag: "IntegrationMethodNotFoundError"
  readonly integrationID: string
  readonly methodID: string
  readonly message: string
}
/** isIntegrationMethodNotFoundError — documented for Open MAGO Kit API/type reference. */
export const isIntegrationMethodNotFoundError = (value: unknown): value is IntegrationMethodNotFoundError =>
  typeof value === "object" && value !== null && "_tag" in value && value["_tag"] === "IntegrationMethodNotFoundError"

/** McpServerNotFoundError — documented for Open MAGO Kit API/type reference. */
export type McpServerNotFoundError = {
  readonly _tag: "McpServerNotFoundError"
  readonly server: string
  readonly message: string
}
/** isMcpServerNotFoundError — documented for Open MAGO Kit API/type reference. */
export const isMcpServerNotFoundError = (value: unknown): value is McpServerNotFoundError =>
  typeof value === "object" && value !== null && "_tag" in value && value["_tag"] === "McpServerNotFoundError"

/** ForbiddenError — documented for Open MAGO Kit API/type reference. */
export type ForbiddenError = { readonly _tag: "ForbiddenError"; readonly message: string }
/** isForbiddenError — documented for Open MAGO Kit API/type reference. */
export const isForbiddenError = (value: unknown): value is ForbiddenError =>
  typeof value === "object" && value !== null && "_tag" in value && value["_tag"] === "ForbiddenError"

/** ProjectNotFoundError — documented for Open MAGO Kit API/type reference. */
export type ProjectNotFoundError = {
  readonly _tag: "ProjectNotFoundError"
  readonly projectID: string
  readonly message: string
}
/** isProjectNotFoundError — documented for Open MAGO Kit API/type reference. */
export const isProjectNotFoundError = (value: unknown): value is ProjectNotFoundError =>
  typeof value === "object" && value !== null && "_tag" in value && value["_tag"] === "ProjectNotFoundError"

/** PermissionSavedNotFoundError — documented for Open MAGO Kit API/type reference. */
export type PermissionSavedNotFoundError = {
  readonly _tag: "PermissionSavedNotFoundError"
  readonly id: string
  readonly message: string
}
/** isPermissionSavedNotFoundError — documented for Open MAGO Kit API/type reference. */
export const isPermissionSavedNotFoundError = (value: unknown): value is PermissionSavedNotFoundError =>
  typeof value === "object" && value !== null && "_tag" in value && value["_tag"] === "PermissionSavedNotFoundError"

/** PermissionNotFoundError — documented for Open MAGO Kit API/type reference. */
export type PermissionNotFoundError = {
  readonly _tag: "PermissionNotFoundError"
  readonly requestID: string
  readonly message: string
}
/** isPermissionNotFoundError — documented for Open MAGO Kit API/type reference. */
export const isPermissionNotFoundError = (value: unknown): value is PermissionNotFoundError =>
  typeof value === "object" && value !== null && "_tag" in value && value["_tag"] === "PermissionNotFoundError"

/** FileNotFoundError — documented for Open MAGO Kit API/type reference. */
export type FileNotFoundError = { readonly _tag: "FileNotFoundError"; readonly path: string; readonly message: string }
/** isFileNotFoundError — documented for Open MAGO Kit API/type reference. */
export const isFileNotFoundError = (value: unknown): value is FileNotFoundError =>
  typeof value === "object" && value !== null && "_tag" in value && value["_tag"] === "FileNotFoundError"

/** RpcError — documented for Open MAGO Kit API/type reference. */
export type RpcError = {
  readonly _tag: "RpcError"
  readonly type: string
  readonly message: string
  readonly data?: unknown | undefined
}
/** isRpcError — documented for Open MAGO Kit API/type reference. */
export const isRpcError = (value: unknown): value is RpcError =>
  typeof value === "object" && value !== null && "_tag" in value && value["_tag"] === "RpcError"

/** RpcInternalError — documented for Open MAGO Kit API/type reference. */
export type RpcInternalError = {
  readonly _tag: "RpcInternalError"
  readonly type: "rpc.internal" | "rpc.invalid_output"
  readonly message: string
  readonly data?: unknown | undefined
}
/** isRpcInternalError — documented for Open MAGO Kit API/type reference. */
export const isRpcInternalError = (value: unknown): value is RpcInternalError =>
  typeof value === "object" && value !== null && "_tag" in value && value["_tag"] === "RpcInternalError"

/** PtyNotFoundError — documented for Open MAGO Kit API/type reference. */
export type PtyNotFoundError = { readonly _tag: "PtyNotFoundError"; readonly ptyID: string; readonly message: string }
/** isPtyNotFoundError — documented for Open MAGO Kit API/type reference. */
export const isPtyNotFoundError = (value: unknown): value is PtyNotFoundError =>
  typeof value === "object" && value !== null && "_tag" in value && value["_tag"] === "PtyNotFoundError"

/** PtyFeatureUnsupportedError — documented for Open MAGO Kit API/type reference. */
export type PtyFeatureUnsupportedError = {
  readonly _tag: "PtyFeatureUnsupportedError"
  readonly feature: string
  readonly message: string
}
/** isPtyFeatureUnsupportedError — documented for Open MAGO Kit API/type reference. */
export const isPtyFeatureUnsupportedError = (value: unknown): value is PtyFeatureUnsupportedError =>
  typeof value === "object" && value !== null && "_tag" in value && value["_tag"] === "PtyFeatureUnsupportedError"

/** BlobNotFoundError — documented for Open MAGO Kit API/type reference. */
export type BlobNotFoundError = {
  readonly _tag: "BlobNotFoundError"
  readonly blobID: string
  readonly message: string
}
/** isBlobNotFoundError — documented for Open MAGO Kit API/type reference. */
export const isBlobNotFoundError = (value: unknown): value is BlobNotFoundError =>
  typeof value === "object" && value !== null && "_tag" in value && value["_tag"] === "BlobNotFoundError"

/** AutomationNotFoundError — documented for Open MAGO Kit API/type reference. */
export type AutomationNotFoundError = {
  readonly _tag: "AutomationNotFoundError"
  readonly automationID: string
  readonly message: string
}
/** isAutomationNotFoundError — documented for Open MAGO Kit API/type reference. */
export const isAutomationNotFoundError = (value: unknown): value is AutomationNotFoundError =>
  typeof value === "object" && value !== null && "_tag" in value && value["_tag"] === "AutomationNotFoundError"

/** ArtifactNotFoundError — documented for Open MAGO Kit API/type reference. */
export type ArtifactNotFoundError = {
  readonly _tag: "ArtifactNotFoundError"
  readonly artifactID: string
  readonly message: string
}
/** isArtifactNotFoundError — documented for Open MAGO Kit API/type reference. */
export const isArtifactNotFoundError = (value: unknown): value is ArtifactNotFoundError =>
  typeof value === "object" && value !== null && "_tag" in value && value["_tag"] === "ArtifactNotFoundError"

/** MachineNotFoundError — documented for Open MAGO Kit API/type reference. */
export type MachineNotFoundError = {
  readonly _tag: "MachineNotFoundError"
  readonly machine: string
  readonly message: string
}
/** isMachineNotFoundError — documented for Open MAGO Kit API/type reference. */
export const isMachineNotFoundError = (value: unknown): value is MachineNotFoundError =>
  typeof value === "object" && value !== null && "_tag" in value && value["_tag"] === "MachineNotFoundError"

/** PushDeviceNotFoundError — documented for Open MAGO Kit API/type reference. */
export type PushDeviceNotFoundError = {
  readonly _tag: "PushDeviceNotFoundError"
  readonly deviceID: string
  readonly message: string
}
/** isPushDeviceNotFoundError — documented for Open MAGO Kit API/type reference. */
export const isPushDeviceNotFoundError = (value: unknown): value is PushDeviceNotFoundError =>
  typeof value === "object" && value !== null && "_tag" in value && value["_tag"] === "PushDeviceNotFoundError"

/** ShellNotFoundError — documented for Open MAGO Kit API/type reference. */
export type ShellNotFoundError = { readonly _tag: "ShellNotFoundError"; readonly id: string; readonly message: string }
/** isShellNotFoundError — documented for Open MAGO Kit API/type reference. */
export const isShellNotFoundError = (value: unknown): value is ShellNotFoundError =>
  typeof value === "object" && value !== null && "_tag" in value && value["_tag"] === "ShellNotFoundError"

/** WorktreeError — documented for Open MAGO Kit API/type reference. */
export type WorktreeError = {
  readonly _tag: "WorktreeError"
  readonly name: "WorktreeError"
  readonly data: { readonly message: string; readonly forceRequired?: boolean | undefined }
}
/** isWorktreeError — documented for Open MAGO Kit API/type reference. */
export const isWorktreeError = (value: unknown): value is WorktreeError =>
  typeof value === "object" && value !== null && "_tag" in value && value["_tag"] === "WorktreeError"

/** VcsInitNotSupportedError — documented for Open MAGO Kit API/type reference. */
export type VcsInitNotSupportedError = {
  readonly _tag: "VcsInitNotSupportedError"
  readonly providerID: string
  readonly message: string
}
/** isVcsInitNotSupportedError — documented for Open MAGO Kit API/type reference. */
export const isVcsInitNotSupportedError = (value: unknown): value is VcsInitNotSupportedError =>
  typeof value === "object" && value !== null && "_tag" in value && value["_tag"] === "VcsInitNotSupportedError"

/** ServerInfoOutput — documented for Open MAGO Kit API/type reference. */
export type ServerInfoOutput = ServerInfo

/** ServerPairOutput — documented for Open MAGO Kit API/type reference. */
export type ServerPairOutput = PairingCode

/** ServerConnectInput — documented for Open MAGO Kit API/type reference. */
export type ServerConnectInput = { readonly code: string }

/** ServerConnectOutput — documented for Open MAGO Kit API/type reference. */
export type ServerConnectOutput = PairingSession

/** LocationGetInput — documented for Open MAGO Kit API/type reference. */
export type LocationGetInput = { readonly location?: { readonly directory?: string | undefined } | undefined }

/** LocationGetOutput — documented for Open MAGO Kit API/type reference. */
export type LocationGetOutput = LocationPublicInfo

/** LocationReloadOutput — documented for Open MAGO Kit API/type reference. */
export type LocationReloadOutput = void

/** AgentListInput — documented for Open MAGO Kit API/type reference. */
export type AgentListInput = { readonly location?: { readonly directory?: string | undefined } | undefined }

/** AgentListOutput — documented for Open MAGO Kit API/type reference. */
export type AgentListOutput = { location: LocationPublicRef; data: Array<AgentInfo> }

/** AgentGetInput — documented for Open MAGO Kit API/type reference. */
export type AgentGetInput = {
  readonly agentID: string
  readonly location?: { readonly directory?: string | undefined } | undefined
}

/** AgentGetOutput — documented for Open MAGO Kit API/type reference. */
export type AgentGetOutput = { location: LocationPublicRef; data: AgentInfo }

/** PluginListInput — documented for Open MAGO Kit API/type reference. */
export type PluginListInput = { readonly location?: { readonly directory?: string | undefined } | undefined }

/** PluginListOutput — documented for Open MAGO Kit API/type reference. */
export type PluginListOutput = { location: LocationPublicRef; data: Array<PluginInfo> }

/** PluginGuiInput — documented for Open MAGO Kit API/type reference. */
export type PluginGuiInput = {
  readonly location?: { readonly directory?: string | undefined } | undefined
  readonly id: string
}

/** PluginGuiOutput — documented for Open MAGO Kit API/type reference. */
export type PluginGuiOutput = { location: LocationPublicRef; data: PluginGuiBundle }

/** PluginCheckInput — documented for Open MAGO Kit API/type reference. */
export type PluginCheckInput = {
  readonly location?: { readonly directory?: string | undefined } | undefined
  readonly target?: string | undefined
}

/** PluginCheckOutput — documented for Open MAGO Kit API/type reference. */
export type PluginCheckOutput = { location: LocationPublicRef; data: Array<PluginInfo> }

/** PluginUpdateInput — documented for Open MAGO Kit API/type reference. */
export type PluginUpdateInput = {
  readonly location?: { readonly directory?: string | undefined } | undefined
  readonly targets: ReadonlyArray<string>
}

/** PluginUpdateOutput — documented for Open MAGO Kit API/type reference. */
export type PluginUpdateOutput = void

/** SessionListInput — documented for Open MAGO Kit API/type reference. */
export type SessionListInput = {
  readonly limit?: number | undefined
  readonly order?: "asc" | "desc" | undefined
  readonly search?: string | undefined
  readonly parentID?: string | null | undefined
  readonly archived?: boolean | undefined
  readonly directory?: string | undefined
  readonly project?: string | undefined
  readonly subpath?: string | undefined
  readonly cursor?: string | undefined
}

/** SessionListOutput — documented for Open MAGO Kit API/type reference. */
export type SessionListOutput = SessionsResponse

/** SessionCreateInput — documented for Open MAGO Kit API/type reference. */
export type SessionCreateInput = {
  readonly id?: string | null | undefined
  readonly parentID?: string | null | undefined
  readonly title?: string | null | undefined
  readonly agent?: string | null | undefined
  readonly model?: { readonly id: string; readonly providerID: string; readonly variant?: string } | null | undefined
  readonly location?: { readonly directory: string } | null | undefined
  readonly metadata?: { readonly [x: string]: JsonValue } | null | undefined
  readonly permissions?:
    | ReadonlyArray<{ readonly action: string; readonly resource: string; readonly effect: "allow" | "deny" | "ask" }>
    | null
    | undefined
}

/** SessionCreateOutput — documented for Open MAGO Kit API/type reference. */
export type SessionCreateOutput = { data: SessionInfo }["data"]

/** SessionActiveOutput — documented for Open MAGO Kit API/type reference. */
export type SessionActiveOutput = { data: { [x: SessionID]: SessionActive } }["data"]

/** SessionGetInput — documented for Open MAGO Kit API/type reference. */
export type SessionGetInput = { readonly sessionID: string }

/** SessionGetOutput — documented for Open MAGO Kit API/type reference. */
export type SessionGetOutput = { data: SessionInfo }["data"]

/** SessionRemoveInput — documented for Open MAGO Kit API/type reference. */
export type SessionRemoveInput = { readonly sessionID: string }

/** SessionRemoveOutput — documented for Open MAGO Kit API/type reference. */
export type SessionRemoveOutput = void

/** SessionForkInput — documented for Open MAGO Kit API/type reference. */
export type SessionForkInput = { readonly sessionID: string; readonly before?: string | undefined }

/** SessionForkOutput — documented for Open MAGO Kit API/type reference. */
export type SessionForkOutput = { data: SessionInfo }["data"]

/** SessionSwitchAgentInput — documented for Open MAGO Kit API/type reference. */
export type SessionSwitchAgentInput = { readonly sessionID: string; readonly agent: string }

/** SessionSwitchAgentOutput — documented for Open MAGO Kit API/type reference. */
export type SessionSwitchAgentOutput = void

/** SessionSwitchModelInput — documented for Open MAGO Kit API/type reference. */
export type SessionSwitchModelInput = {
  readonly sessionID: string
  readonly model: { readonly id: string; readonly providerID: string; readonly variant?: string }
}

/** SessionSwitchModelOutput — documented for Open MAGO Kit API/type reference. */
export type SessionSwitchModelOutput = void

/** SessionUpdateInput — documented for Open MAGO Kit API/type reference. */
export type SessionUpdateInput = {
  readonly sessionID: string
  readonly title?: string | undefined
  readonly metadata?: { readonly [x: string]: JsonValue } | undefined
  readonly permissions?:
    | ReadonlyArray<{ readonly action: string; readonly resource: string; readonly effect: "allow" | "deny" | "ask" }>
    | undefined
  readonly archived?: boolean | undefined
}

/** SessionUpdateOutput — documented for Open MAGO Kit API/type reference. */
export type SessionUpdateOutput = void

/** SessionMoveInput — documented for Open MAGO Kit API/type reference. */
export type SessionMoveInput = {
  readonly sessionID: string
  readonly directory: string
  readonly delivery?: ("steer" | "queue") | undefined
}

/** SessionMoveOutput — documented for Open MAGO Kit API/type reference. */
export type SessionMoveOutput = void

/** SessionPromptInput — documented for Open MAGO Kit API/type reference. */
export type SessionPromptInput = {
  readonly sessionID: string
  readonly id?: string | null | undefined
  readonly text: string
  readonly files?:
    | ReadonlyArray<{
        readonly uri: string
        readonly source?: { readonly type: "inline" } | { readonly type: "uri"; readonly uri: string }
        readonly name?: string
        readonly description?: string
        readonly mention?: { readonly start: number; readonly end: number; readonly text: string }
      }>
    | undefined
  readonly agents?:
    | ReadonlyArray<{
        readonly name: string
        readonly mention?: { readonly start: number; readonly end: number; readonly text: string }
      }>
    | undefined
  readonly skills?:
    | ReadonlyArray<{
        readonly id: string
        readonly mention?: { readonly start: number; readonly end: number; readonly text: string }
      }>
    | undefined
  readonly metadata?: { readonly [x: string]: JsonValue } | undefined
  readonly delivery?: ("steer" | "queue") | null | undefined
  readonly resume?: boolean | null | undefined
}

/** SessionPromptOutput — documented for Open MAGO Kit API/type reference. */
export type SessionPromptOutput = { data: SessionInboxUser }["data"]

/** SessionCommandInput — documented for Open MAGO Kit API/type reference. */
export type SessionCommandInput = {
  readonly sessionID: string
  readonly name: string
  readonly text: string
  readonly files?:
    | ReadonlyArray<{
        readonly uri: string
        readonly source?: { readonly type: "inline" } | { readonly type: "uri"; readonly uri: string }
        readonly name?: string
        readonly description?: string
        readonly mention?: { readonly start: number; readonly end: number; readonly text: string }
      }>
    | undefined
  readonly agents?:
    | ReadonlyArray<{
        readonly name: string
        readonly mention?: { readonly start: number; readonly end: number; readonly text: string }
      }>
    | undefined
  readonly skills?:
    | ReadonlyArray<{
        readonly id: string
        readonly mention?: { readonly start: number; readonly end: number; readonly text: string }
      }>
    | undefined
  readonly delivery?: ("steer" | "queue") | null | undefined
}

/** SessionCommandOutput — documented for Open MAGO Kit API/type reference. */
export type SessionCommandOutput = void

/** SessionSyntheticInput — documented for Open MAGO Kit API/type reference. */
export type SessionSyntheticInput = {
  readonly sessionID: string
  readonly id?: string | null | undefined
  readonly text: string
  readonly description?: string | null | undefined
  readonly metadata?: { readonly [x: string]: JsonValue } | undefined
  readonly delivery?: ("steer" | "queue") | null | undefined
  readonly resume?: boolean | null | undefined
}

/** SessionSyntheticOutput — documented for Open MAGO Kit API/type reference. */
export type SessionSyntheticOutput = { data: SessionInboxSynthetic }["data"]

/** SessionShellInput — documented for Open MAGO Kit API/type reference. */
export type SessionShellInput = {
  readonly sessionID: string
  readonly id?: string | undefined
  readonly command: string
}

/** SessionShellOutput — documented for Open MAGO Kit API/type reference. */
export type SessionShellOutput = void

/** SessionCompactInput — documented for Open MAGO Kit API/type reference. */
export type SessionCompactInput = {
  readonly sessionID: string
  readonly id?: string | undefined
  readonly delivery?: ("steer" | "queue") | undefined
}

/** SessionCompactOutput — documented for Open MAGO Kit API/type reference. */
export type SessionCompactOutput = { data: SessionInboxCompaction }["data"]

/** SessionRevertStageInput — documented for Open MAGO Kit API/type reference. */
export type SessionRevertStageInput = {
  readonly sessionID: string
  readonly messageID: string
  readonly files?: boolean | undefined
}

/** SessionRevertStageOutput — documented for Open MAGO Kit API/type reference. */
export type SessionRevertStageOutput = { data: SessionRevert }["data"]

/** SessionRevertClearInput — documented for Open MAGO Kit API/type reference. */
export type SessionRevertClearInput = { readonly sessionID: string }

/** SessionRevertClearOutput — documented for Open MAGO Kit API/type reference. */
export type SessionRevertClearOutput = void

/** SessionRevertCommitInput — documented for Open MAGO Kit API/type reference. */
export type SessionRevertCommitInput = { readonly sessionID: string }

/** SessionRevertCommitOutput — documented for Open MAGO Kit API/type reference. */
export type SessionRevertCommitOutput = void

/** SessionContextInput — documented for Open MAGO Kit API/type reference. */
export type SessionContextInput = { readonly sessionID: string }

/** SessionContextOutput — documented for Open MAGO Kit API/type reference. */
export type SessionContextOutput = { data: Array<SessionMessageInfo> }["data"]

/** SessionDiffInput — documented for Open MAGO Kit API/type reference. */
export type SessionDiffInput = {
  readonly sessionID: string
  readonly from?: string | undefined
  readonly to?: string | undefined
  readonly context?: number | undefined
}

/** SessionDiffOutput — documented for Open MAGO Kit API/type reference. */
export type SessionDiffOutput = { data: Array<FileDiffInfo> }["data"]

/** SessionInboxListInput — documented for Open MAGO Kit API/type reference. */
export type SessionInboxListInput = { readonly sessionID: string }

/** SessionInboxListOutput — documented for Open MAGO Kit API/type reference. */
export type SessionInboxListOutput = { data: Array<SessionInboxInfo> }["data"]

/** SessionInboxCancelInput — documented for Open MAGO Kit API/type reference. */
export type SessionInboxCancelInput = { readonly sessionID: string; readonly inboxID: string }

/** SessionInboxCancelOutput — documented for Open MAGO Kit API/type reference. */
export type SessionInboxCancelOutput = void

/** SessionInboxUpdateInput — documented for Open MAGO Kit API/type reference. */
export type SessionInboxUpdateInput = {
  readonly sessionID: string
  readonly inboxID: string
  readonly delivery: "steer" | "queue"
}

/** SessionInboxUpdateOutput — documented for Open MAGO Kit API/type reference. */
export type SessionInboxUpdateOutput = void

/** SessionGenerateInput — documented for Open MAGO Kit API/type reference. */
export type SessionGenerateInput = { readonly sessionID: string; readonly prompt: string }

/** SessionGenerateOutput — documented for Open MAGO Kit API/type reference. */
export type SessionGenerateOutput = SessionGenerateResponse["data"]

/** SessionInterruptInput — documented for Open MAGO Kit API/type reference. */
export type SessionInterruptInput = { readonly sessionID: string; readonly resume?: boolean | undefined }

/** SessionInterruptOutput — documented for Open MAGO Kit API/type reference. */
export type SessionInterruptOutput = SessionInterruptResponse

/** SessionBackgroundInput — documented for Open MAGO Kit API/type reference. */
export type SessionBackgroundInput = { readonly sessionID: string }

/** SessionBackgroundOutput — documented for Open MAGO Kit API/type reference. */
export type SessionBackgroundOutput = void

/** SessionMessageGetInput — documented for Open MAGO Kit API/type reference. */
export type SessionMessageGetInput = { readonly sessionID: string; readonly messageID: string }

/** SessionMessageGetOutput — documented for Open MAGO Kit API/type reference. */
export type SessionMessageGetOutput = { data: SessionMessageInfo }["data"]

/** SessionFormListInput — documented for Open MAGO Kit API/type reference. */
export type SessionFormListInput = { readonly sessionID: string }

/** SessionFormListOutput — documented for Open MAGO Kit API/type reference. */
export type SessionFormListOutput = { data: Array<FormInfo> }["data"]

/** SessionFormCreateInput — documented for Open MAGO Kit API/type reference. */
export type SessionFormCreateInput = {
  readonly sessionID: string
  readonly id?: string | null | undefined
  readonly title: string
  readonly metadata?: { readonly [x: string]: JsonValue } | undefined
  readonly fields: readonly [
    (
      | {
          readonly key: string
          readonly title?: string
          readonly description?: string
          readonly required?: boolean
          readonly hidden?: boolean
          readonly when?: ReadonlyArray<{
            readonly key: string
            readonly op: "eq" | "neq"
            readonly value: string | number | "Infinity" | "-Infinity" | "NaN" | boolean
          }>
          readonly type: "string"
          readonly format?: "email" | "uri" | "date" | "date-time"
          readonly minLength?: number
          readonly maxLength?: number
          readonly pattern?: string
          readonly placeholder?: string
          readonly default?: string
          readonly options?: ReadonlyArray<{
            readonly value: string
            readonly label: string
            readonly description?: string
          }>
          readonly custom?: boolean
        }
      | {
          readonly key: string
          readonly title?: string
          readonly description?: string
          readonly required?: boolean
          readonly hidden?: boolean
          readonly when?: ReadonlyArray<{
            readonly key: string
            readonly op: "eq" | "neq"
            readonly value: string | number | "Infinity" | "-Infinity" | "NaN" | boolean
          }>
          readonly type: "number"
          readonly minimum?: number | "Infinity" | "-Infinity" | "NaN"
          readonly maximum?: number | "Infinity" | "-Infinity" | "NaN"
          readonly default?: number | "Infinity" | "-Infinity" | "NaN"
        }
      | {
          readonly key: string
          readonly title?: string
          readonly description?: string
          readonly required?: boolean
          readonly hidden?: boolean
          readonly when?: ReadonlyArray<{
            readonly key: string
            readonly op: "eq" | "neq"
            readonly value: string | number | "Infinity" | "-Infinity" | "NaN" | boolean
          }>
          readonly type: "integer"
          readonly minimum?: number | "Infinity" | "-Infinity" | "NaN"
          readonly maximum?: number | "Infinity" | "-Infinity" | "NaN"
          readonly default?: number | "Infinity" | "-Infinity" | "NaN"
        }
      | {
          readonly key: string
          readonly title?: string
          readonly description?: string
          readonly required?: boolean
          readonly hidden?: boolean
          readonly when?: ReadonlyArray<{
            readonly key: string
            readonly op: "eq" | "neq"
            readonly value: string | number | "Infinity" | "-Infinity" | "NaN" | boolean
          }>
          readonly type: "boolean"
          readonly default?: boolean
        }
      | {
          readonly key: string
          readonly title?: string
          readonly description?: string
          readonly required?: boolean
          readonly hidden?: boolean
          readonly when?: ReadonlyArray<{
            readonly key: string
            readonly op: "eq" | "neq"
            readonly value: string | number | "Infinity" | "-Infinity" | "NaN" | boolean
          }>
          readonly type: "multiselect"
          readonly options: ReadonlyArray<{
            readonly value: string
            readonly label: string
            readonly description?: string
          }>
          readonly minItems?: number
          readonly maxItems?: number
          readonly custom?: boolean
          readonly default?: ReadonlyArray<string>
        }
      | {
          readonly key: string
          readonly type: "external"
          readonly url: string
          readonly title?: string
          readonly description?: string
        }
    ),
    ...Array<
      | {
          readonly key: string
          readonly title?: string
          readonly description?: string
          readonly required?: boolean
          readonly hidden?: boolean
          readonly when?: ReadonlyArray<{
            readonly key: string
            readonly op: "eq" | "neq"
            readonly value: string | number | "Infinity" | "-Infinity" | "NaN" | boolean
          }>
          readonly type: "string"
          readonly format?: "email" | "uri" | "date" | "date-time"
          readonly minLength?: number
          readonly maxLength?: number
          readonly pattern?: string
          readonly placeholder?: string
          readonly default?: string
          readonly options?: ReadonlyArray<{
            readonly value: string
            readonly label: string
            readonly description?: string
          }>
          readonly custom?: boolean
        }
      | {
          readonly key: string
          readonly title?: string
          readonly description?: string
          readonly required?: boolean
          readonly hidden?: boolean
          readonly when?: ReadonlyArray<{
            readonly key: string
            readonly op: "eq" | "neq"
            readonly value: string | number | "Infinity" | "-Infinity" | "NaN" | boolean
          }>
          readonly type: "number"
          readonly minimum?: number | "Infinity" | "-Infinity" | "NaN"
          readonly maximum?: number | "Infinity" | "-Infinity" | "NaN"
          readonly default?: number | "Infinity" | "-Infinity" | "NaN"
        }
      | {
          readonly key: string
          readonly title?: string
          readonly description?: string
          readonly required?: boolean
          readonly hidden?: boolean
          readonly when?: ReadonlyArray<{
            readonly key: string
            readonly op: "eq" | "neq"
            readonly value: string | number | "Infinity" | "-Infinity" | "NaN" | boolean
          }>
          readonly type: "integer"
          readonly minimum?: number | "Infinity" | "-Infinity" | "NaN"
          readonly maximum?: number | "Infinity" | "-Infinity" | "NaN"
          readonly default?: number | "Infinity" | "-Infinity" | "NaN"
        }
      | {
          readonly key: string
          readonly title?: string
          readonly description?: string
          readonly required?: boolean
          readonly hidden?: boolean
          readonly when?: ReadonlyArray<{
            readonly key: string
            readonly op: "eq" | "neq"
            readonly value: string | number | "Infinity" | "-Infinity" | "NaN" | boolean
          }>
          readonly type: "boolean"
          readonly default?: boolean
        }
      | {
          readonly key: string
          readonly title?: string
          readonly description?: string
          readonly required?: boolean
          readonly hidden?: boolean
          readonly when?: ReadonlyArray<{
            readonly key: string
            readonly op: "eq" | "neq"
            readonly value: string | number | "Infinity" | "-Infinity" | "NaN" | boolean
          }>
          readonly type: "multiselect"
          readonly options: ReadonlyArray<{
            readonly value: string
            readonly label: string
            readonly description?: string
          }>
          readonly minItems?: number
          readonly maxItems?: number
          readonly custom?: boolean
          readonly default?: ReadonlyArray<string>
        }
      | {
          readonly key: string
          readonly type: "external"
          readonly url: string
          readonly title?: string
          readonly description?: string
        }
    >,
  ]
}

/** SessionFormCreateOutput — documented for Open MAGO Kit API/type reference. */
export type SessionFormCreateOutput = { data: FormInfo }["data"]

/** SessionFormGetInput — documented for Open MAGO Kit API/type reference. */
export type SessionFormGetInput = { readonly sessionID: string; readonly formID: string }

/** SessionFormGetOutput — documented for Open MAGO Kit API/type reference. */
export type SessionFormGetOutput = { data: FormDetail }["data"]

/** SessionFormReplyInput — documented for Open MAGO Kit API/type reference. */
export type SessionFormReplyInput = {
  readonly sessionID: string
  readonly formID: string
  readonly answer: { readonly [x: string]: string | number | boolean | ReadonlyArray<string> }
}

/** SessionFormReplyOutput — documented for Open MAGO Kit API/type reference. */
export type SessionFormReplyOutput = void

/** SessionFormCancelInput — documented for Open MAGO Kit API/type reference. */
export type SessionFormCancelInput = {
  readonly sessionID: string
  readonly formID: string
  readonly message?: string | undefined
}

/** SessionFormCancelOutput — documented for Open MAGO Kit API/type reference. */
export type SessionFormCancelOutput = void

/** SessionEnvironmentInput — documented for Open MAGO Kit API/type reference. */
export type SessionEnvironmentInput = {
  readonly sessionID: string
  readonly variables: { readonly [x: string]: string }
}

/** SessionEnvironmentOutput — documented for Open MAGO Kit API/type reference. */
export type SessionEnvironmentOutput = void

/** SessionViewInput — documented for Open MAGO Kit API/type reference. */
export type SessionViewInput = { readonly sessionID: string; readonly idle: number }

/** SessionViewOutput — documented for Open MAGO Kit API/type reference. */
export type SessionViewOutput = void

/** ExperimentalSessionStatsInput — documented for Open MAGO Kit API/type reference. */
export type ExperimentalSessionStatsInput = {
  readonly from?: number | undefined
  readonly to?: number | undefined
  readonly project?: string | undefined
  readonly timezone?: string | undefined
  readonly tools?: "none" | "summary" | "detail" | undefined
}

/** ExperimentalSessionStatsOutput — documented for Open MAGO Kit API/type reference. */
export type ExperimentalSessionStatsOutput = { data: SessionStatsInfo }["data"]

/** ExperimentalSessionImportInput — documented for Open MAGO Kit API/type reference. */
export type ExperimentalSessionImportInput = {
  readonly info: {
    readonly id: string
    readonly parentID?: string
    readonly fork?: {
      readonly sessionID: string
      readonly boundary:
        | { readonly type: "before"; readonly messageID: string }
        | { readonly type: "through"; readonly messageID: string }
    }
    readonly projectID: string
    readonly agent?: string
    readonly model?: { readonly id: string; readonly providerID: string; readonly variant?: string }
    readonly cost: number
    readonly tokens: {
      readonly input: number
      readonly output: number
      readonly reasoning: number
      readonly cache: { readonly read: number; readonly write: number }
    }
    readonly outcome?: "succeeded" | "failed" | "interrupted"
    readonly time: {
      readonly created: number
      readonly updated: number
      readonly busy?: number
      readonly idle?: number
      readonly viewed?: number
      readonly archived?: number
    }
    readonly title?: string
    readonly subpath?: string
    readonly metadata?: { readonly [x: string]: JsonValue }
    readonly permissions?: ReadonlyArray<{
      readonly action: string
      readonly resource: string
      readonly effect: "allow" | "deny" | "ask"
    }>
    readonly revert?: {
      readonly messageID: string
      readonly partID?: string
      readonly snapshot?: string
      readonly files?: ReadonlyArray<{
        readonly file: string
        readonly patch: string
        readonly additions: number
        readonly deletions: number
        readonly status: "added" | "deleted" | "modified"
        readonly more?: true
      }>
    }
    readonly location: { readonly directory: string }
  }
  readonly messages: ReadonlyArray<JsonValue>
  readonly location?: { readonly directory: string } | null | undefined
}

/** ExperimentalSessionImportOutput — documented for Open MAGO Kit API/type reference. */
export type ExperimentalSessionImportOutput = { data: SessionInfo }["data"]

/** ExperimentalSessionExportInput — documented for Open MAGO Kit API/type reference. */
export type ExperimentalSessionExportInput = { readonly sessionID: string; readonly sanitize?: boolean | undefined }

/** ExperimentalSessionExportOutput — documented for Open MAGO Kit API/type reference. */
export type ExperimentalSessionExportOutput = { data: SessionTransferData }["data"]

/** ExperimentalSessionSkillInput — documented for Open MAGO Kit API/type reference. */
export type ExperimentalSessionSkillInput = {
  readonly sessionID: string
  readonly id: string
  readonly resume?: boolean | undefined
}

/** ExperimentalSessionSkillOutput — documented for Open MAGO Kit API/type reference. */
export type ExperimentalSessionSkillOutput = void

/** ExperimentalSessionWaitInput — documented for Open MAGO Kit API/type reference. */
export type ExperimentalSessionWaitInput = { readonly sessionID: string }

/** ExperimentalSessionWaitOutput — documented for Open MAGO Kit API/type reference. */
export type ExperimentalSessionWaitOutput = void

/** ExperimentalSessionInstructionsEntryListInput — documented for Open MAGO Kit API/type reference. */
export type ExperimentalSessionInstructionsEntryListInput = { readonly sessionID: string }

/** ExperimentalSessionInstructionsEntryListOutput — documented for Open MAGO Kit API/type reference. */
export type ExperimentalSessionInstructionsEntryListOutput = { data: Array<InstructionEntryInfo> }["data"]

/** ExperimentalSessionInstructionsEntryPutInput — documented for Open MAGO Kit API/type reference. */
export type ExperimentalSessionInstructionsEntryPutInput = {
  readonly sessionID: string
  readonly key: string
  readonly value: JsonValue
}

/** ExperimentalSessionInstructionsEntryPutOutput — documented for Open MAGO Kit API/type reference. */
export type ExperimentalSessionInstructionsEntryPutOutput = void

/** ExperimentalSessionInstructionsEntryRemoveInput — documented for Open MAGO Kit API/type reference. */
export type ExperimentalSessionInstructionsEntryRemoveInput = { readonly sessionID: string; readonly key: string }

/** ExperimentalSessionInstructionsEntryRemoveOutput — documented for Open MAGO Kit API/type reference. */
export type ExperimentalSessionInstructionsEntryRemoveOutput = void

/** ExperimentalSessionLogInput — documented for Open MAGO Kit API/type reference. */
export type ExperimentalSessionLogInput = {
  readonly sessionID: string
  readonly after?: number | undefined
  readonly follow?: boolean | undefined
}

/** ExperimentalSessionLogOutput — documented for Open MAGO Kit API/type reference. */
export type ExperimentalSessionLogOutput = SessionLogItem

/** MessageListInput — documented for Open MAGO Kit API/type reference. */
export type MessageListInput = {
  readonly sessionID: string
  readonly limit?: number | undefined
  readonly order?: "asc" | "desc" | undefined
  readonly cursor?: string | undefined
  readonly type?:
    | "agent-switched"
    | "model-switched"
    | "location-switched"
    | "user"
    | "synthetic"
    | "system"
    | "skill"
    | "shell"
    | "assistant"
    | "compaction"
    | "idle"
    | undefined
}

/** MessageListOutput — documented for Open MAGO Kit API/type reference. */
export type MessageListOutput = SessionMessagesResponse

/** ModelListInput — documented for Open MAGO Kit API/type reference. */
export type ModelListInput = {
  readonly location?: { readonly directory?: string | undefined } | undefined
  readonly types?:
    | ReadonlyArray<
        "chat" | "decision" | "image" | "video" | "realtime" | "embedding" | "transcription" | (string & {})
      >
    | undefined
}

/** ModelListOutput — documented for Open MAGO Kit API/type reference. */
export type ModelListOutput = { location: LocationPublicRef; data: Array<ModelInfo> }

/** ModelDefaultInput — documented for Open MAGO Kit API/type reference. */
export type ModelDefaultInput = { readonly location?: { readonly directory?: string | undefined } | undefined }

/** ModelDefaultOutput — documented for Open MAGO Kit API/type reference. */
export type ModelDefaultOutput = { location: LocationPublicRef; data: ModelInfo | null }

/** ExperimentalGenerateTextInput — documented for Open MAGO Kit API/type reference. */
export type ExperimentalGenerateTextInput = {
  readonly prompt: string
  readonly model?: { readonly id: string; readonly providerID: string; readonly variant?: string } | null | undefined
}

/** ExperimentalGenerateTextOutput — documented for Open MAGO Kit API/type reference. */
export type ExperimentalGenerateTextOutput = GenerateTextResponse["data"]

/** ExperimentalGenerateImageInput — documented for Open MAGO Kit API/type reference. */
export type ExperimentalGenerateImageInput = {
  readonly model: { readonly id: string; readonly providerID: string; readonly variant?: string }
  readonly prompt: string
  readonly images?: ReadonlyArray<{ readonly data: string; readonly mime: string; readonly name?: string }> | undefined
  readonly n?: number | undefined
  readonly aspect?: `${number}${":"}${number}` | undefined
  readonly resolution?: ("1K" | "2K" | "4K" | (string & {})) | undefined
}

/** ExperimentalGenerateImageOutput — documented for Open MAGO Kit API/type reference. */
export type ExperimentalGenerateImageOutput = GenerateImageResponse["data"]

/** ExperimentalGenerateVideoCreateInput — documented for Open MAGO Kit API/type reference. */
export type ExperimentalGenerateVideoCreateInput = {
  readonly model: { readonly id: string; readonly providerID: string; readonly variant?: string }
  readonly prompt: string
  readonly start?: { readonly data: string; readonly mime: string; readonly name?: string } | undefined
  readonly end?: { readonly data: string; readonly mime: string; readonly name?: string } | undefined
  readonly references?:
    | ReadonlyArray<{ readonly data: string; readonly mime: string; readonly name?: string }>
    | undefined
  readonly duration?: number | undefined
  readonly aspect?: (`${number}${":"}${number}` | "auto") | undefined
  readonly resolution?: ("480p" | "720p" | "1080p" | "4k" | (string & {})) | undefined
  readonly sound?: boolean | undefined
}

/** ExperimentalGenerateVideoCreateOutput — documented for Open MAGO Kit API/type reference. */
export type ExperimentalGenerateVideoCreateOutput = GenerateVideoCreateResponse["data"]

/** ExperimentalGenerateVideoGetInput — documented for Open MAGO Kit API/type reference. */
export type ExperimentalGenerateVideoGetInput = { readonly id: string }

/** ExperimentalGenerateVideoGetOutput — documented for Open MAGO Kit API/type reference. */
export type ExperimentalGenerateVideoGetOutput = GenerateVideoGetResponse["data"]

/** ExperimentalGenerateDecisionsInput — documented for Open MAGO Kit API/type reference. */
export type ExperimentalGenerateDecisionsInput = {
  readonly model: { readonly id: string; readonly providerID: string; readonly variant?: string }
  readonly input: ReadonlyArray<
    | { readonly type: "text"; readonly text: string }
    | { readonly type: "json"; readonly value: JsonValue }
    | { readonly type: "file"; readonly data: string; readonly mime: string; readonly name?: string }
  >
  readonly questions: ReadonlyArray<
    | {
        readonly type: "predicate"
        readonly name: string
        readonly instructions: string
        readonly criteria?: { readonly true?: string; readonly false?: string }
      }
    | {
        readonly type: "choice"
        readonly name: string
        readonly instructions: string
        readonly choices: ReadonlyArray<{ readonly value: string | boolean; readonly description?: string }>
      }
    | {
        readonly type: "score"
        readonly name: string
        readonly instructions: string
        readonly levels: ReadonlyArray<{ readonly label: string; readonly description?: string }>
      }
  >
}

/** ExperimentalGenerateDecisionsOutput — documented for Open MAGO Kit API/type reference. */
export type ExperimentalGenerateDecisionsOutput = GenerateDecisionsResponse["data"]

/** ExperimentalVoiceModelsOutput — documented for Open MAGO Kit API/type reference. */
export type ExperimentalVoiceModelsOutput = VoiceModelsResponse["data"]

/** ExperimentalVoiceSessionInput — documented for Open MAGO Kit API/type reference. */
export type ExperimentalVoiceSessionInput = {
  readonly model: string
  readonly session?: { readonly [x: string]: unknown } | undefined
  readonly transport:
    | { readonly type: "webrtc"; readonly sdp: string; readonly dcid?: number | undefined }
    | { readonly type: "websocket" }
}

/** ExperimentalVoiceSessionOutput — documented for Open MAGO Kit API/type reference. */
export type ExperimentalVoiceSessionOutput = VoiceSessionResponse["data"]

/** ProviderListInput — documented for Open MAGO Kit API/type reference. */
export type ProviderListInput = { readonly location?: { readonly directory?: string | undefined } | undefined }

/** ProviderListOutput — documented for Open MAGO Kit API/type reference. */
export type ProviderListOutput = { location: LocationPublicRef; data: Array<ProviderInfo> }

/** ProviderGetInput — documented for Open MAGO Kit API/type reference. */
export type ProviderGetInput = {
  readonly providerID: string
  readonly location?: { readonly directory?: string | undefined } | undefined
}

/** ProviderGetOutput — documented for Open MAGO Kit API/type reference. */
export type ProviderGetOutput = { location: LocationPublicRef; data: ProviderInfo }

/** IntegrationListInput — documented for Open MAGO Kit API/type reference. */
export type IntegrationListInput = { readonly location?: { readonly directory?: string | undefined } | undefined }

/** IntegrationListOutput — documented for Open MAGO Kit API/type reference. */
export type IntegrationListOutput = { location: LocationPublicRef; data: Array<IntegrationInfo> }

/** IntegrationGetInput — documented for Open MAGO Kit API/type reference. */
export type IntegrationGetInput = {
  readonly integrationID: string
  readonly location?: { readonly directory?: string | undefined } | undefined
}

/** IntegrationGetOutput — documented for Open MAGO Kit API/type reference. */
export type IntegrationGetOutput = { location: LocationPublicRef; data: IntegrationInfo }

/** IntegrationConnectKeyInput — documented for Open MAGO Kit API/type reference. */
export type IntegrationConnectKeyInput = {
  readonly integrationID: string
  readonly location?: { readonly directory?: string | undefined } | undefined
  readonly key: string
  readonly answer?: { readonly [x: string]: string | number | boolean | ReadonlyArray<string> } | undefined
  readonly label?: string | undefined
}

/** IntegrationConnectKeyOutput — documented for Open MAGO Kit API/type reference. */
export type IntegrationConnectKeyOutput = void

/** IntegrationConnectExternalInput — documented for Open MAGO Kit API/type reference. */
export type IntegrationConnectExternalInput = {
  readonly integrationID: string
  readonly location?: { readonly directory?: string | undefined } | undefined
  readonly methodID: string
  readonly answer?: { readonly [x: string]: string | number | boolean | ReadonlyArray<string> } | undefined
  readonly label?: string | undefined
}

/** IntegrationConnectExternalOutput — documented for Open MAGO Kit API/type reference. */
export type IntegrationConnectExternalOutput = void

/** IntegrationOauthConnectInput — documented for Open MAGO Kit API/type reference. */
export type IntegrationOauthConnectInput = {
  readonly integrationID: string
  readonly location?: { readonly directory?: string | undefined } | undefined
  readonly methodID: string
  readonly answer?: { readonly [x: string]: string | number | boolean | ReadonlyArray<string> } | undefined
  readonly label?: string | undefined
}

/** IntegrationOauthConnectOutput — documented for Open MAGO Kit API/type reference. */
export type IntegrationOauthConnectOutput = { location: LocationPublicRef; data: IntegrationAttempt }

/** IntegrationOauthStatusInput — documented for Open MAGO Kit API/type reference. */
export type IntegrationOauthStatusInput = {
  readonly integrationID: string
  readonly attemptID: string
  readonly location?: { readonly directory?: string | undefined } | undefined
}

/** IntegrationOauthStatusOutput — documented for Open MAGO Kit API/type reference. */
export type IntegrationOauthStatusOutput = { location: LocationPublicRef; data: IntegrationAttemptStatus }

/** IntegrationOauthCompleteInput — documented for Open MAGO Kit API/type reference. */
export type IntegrationOauthCompleteInput = {
  readonly integrationID: string
  readonly attemptID: string
  readonly location?: { readonly directory?: string | undefined } | undefined
  readonly code?: string | undefined
}

/** IntegrationOauthCompleteOutput — documented for Open MAGO Kit API/type reference. */
export type IntegrationOauthCompleteOutput = void

/** IntegrationOauthCancelInput — documented for Open MAGO Kit API/type reference. */
export type IntegrationOauthCancelInput = {
  readonly integrationID: string
  readonly attemptID: string
  readonly location?: { readonly directory?: string | undefined } | undefined
}

/** IntegrationOauthCancelOutput — documented for Open MAGO Kit API/type reference. */
export type IntegrationOauthCancelOutput = void

/** IntegrationCommandConnectInput — documented for Open MAGO Kit API/type reference. */
export type IntegrationCommandConnectInput = {
  readonly integrationID: string
  readonly location?: { readonly directory?: string | undefined } | undefined
  readonly methodID: string
  readonly label?: string | undefined
}

/** IntegrationCommandConnectOutput — documented for Open MAGO Kit API/type reference. */
export type IntegrationCommandConnectOutput = { location: LocationPublicRef; data: IntegrationCommandAttempt }

/** IntegrationCommandStatusInput — documented for Open MAGO Kit API/type reference. */
export type IntegrationCommandStatusInput = {
  readonly integrationID: string
  readonly attemptID: string
  readonly location?: { readonly directory?: string | undefined } | undefined
}

/** IntegrationCommandStatusOutput — documented for Open MAGO Kit API/type reference. */
export type IntegrationCommandStatusOutput = { location: LocationPublicRef; data: IntegrationCommandAttemptStatus }

/** IntegrationCommandCancelInput — documented for Open MAGO Kit API/type reference. */
export type IntegrationCommandCancelInput = {
  readonly integrationID: string
  readonly attemptID: string
  readonly location?: { readonly directory?: string | undefined } | undefined
}

/** IntegrationCommandCancelOutput — documented for Open MAGO Kit API/type reference. */
export type IntegrationCommandCancelOutput = void

/** ExperimentalIntegrationWellknownAddInput — documented for Open MAGO Kit API/type reference. */
export type ExperimentalIntegrationWellknownAddInput = {
  readonly location?: { readonly directory?: string | undefined } | undefined
  readonly url: string
}

/** ExperimentalIntegrationWellknownAddOutput — documented for Open MAGO Kit API/type reference. */
export type ExperimentalIntegrationWellknownAddOutput = void

/** McpListInput — documented for Open MAGO Kit API/type reference. */
export type McpListInput = { readonly location?: { readonly directory?: string | undefined } | undefined }

/** McpListOutput — documented for Open MAGO Kit API/type reference. */
export type McpListOutput = { location: LocationPublicRef; data: Array<McpServer> }

/** McpResourceCatalogInput — documented for Open MAGO Kit API/type reference. */
export type McpResourceCatalogInput = { readonly location?: { readonly directory?: string | undefined } | undefined }

/** McpResourceCatalogOutput — documented for Open MAGO Kit API/type reference. */
export type McpResourceCatalogOutput = { location: LocationPublicRef; data: McpResourceCatalog }

/** ExperimentalMcpAddInput — documented for Open MAGO Kit API/type reference. */
export type ExperimentalMcpAddInput = {
  readonly server: string
  readonly location?: { readonly directory?: string | undefined } | undefined
  readonly config:
    | {
        readonly type: "local"
        readonly command: ReadonlyArray<string>
        readonly cwd?: string
        readonly environment?: { readonly [x: string]: string }
        readonly disabled?: boolean
        readonly codemode?: boolean
        readonly timeout?: { readonly startup?: number; readonly catalog?: number; readonly execution?: number }
        readonly protocol?: "legacy" | "auto" | "2026-07-28"
        readonly pool?: boolean
      }
    | {
        readonly type: "remote"
        readonly url: string
        readonly headers?: { readonly [x: string]: string }
        readonly oauth?:
          | {
              readonly client_id?: string
              readonly client_secret?: string
              readonly scope?: string
              readonly callback_port?: number
              readonly redirect_uri?: string
              readonly auth_server_metadata_url?: string
            }
          | false
        readonly disabled?: boolean
        readonly codemode?: boolean
        readonly timeout?: { readonly startup?: number; readonly catalog?: number; readonly execution?: number }
        readonly protocol?: "legacy" | "auto" | "2026-07-28"
        readonly pool?: boolean
      }
}

/** ExperimentalMcpAddOutput — documented for Open MAGO Kit API/type reference. */
export type ExperimentalMcpAddOutput = void

/** ExperimentalMcpRemoveInput — documented for Open MAGO Kit API/type reference. */
export type ExperimentalMcpRemoveInput = {
  readonly server: string
  readonly location?: { readonly directory?: string | undefined } | undefined
}

/** ExperimentalMcpRemoveOutput — documented for Open MAGO Kit API/type reference. */
export type ExperimentalMcpRemoveOutput = void

/** ExperimentalMcpConnectInput — documented for Open MAGO Kit API/type reference. */
export type ExperimentalMcpConnectInput = {
  readonly server: string
  readonly location?: { readonly directory?: string | undefined } | undefined
}

/** ExperimentalMcpConnectOutput — documented for Open MAGO Kit API/type reference. */
export type ExperimentalMcpConnectOutput = void

/** ExperimentalMcpDisconnectInput — documented for Open MAGO Kit API/type reference. */
export type ExperimentalMcpDisconnectInput = {
  readonly server: string
  readonly location?: { readonly directory?: string | undefined } | undefined
}

/** ExperimentalMcpDisconnectOutput — documented for Open MAGO Kit API/type reference. */
export type ExperimentalMcpDisconnectOutput = void

/** ExperimentalMcpClientTokenInput — documented for Open MAGO Kit API/type reference. */
export type ExperimentalMcpClientTokenInput = {
  readonly location?: { readonly directory?: string | undefined } | undefined
  readonly name: string
  readonly "x-opencode-ticket"?: string | undefined
}

/** ExperimentalMcpClientTokenOutput — documented for Open MAGO Kit API/type reference. */
export type ExperimentalMcpClientTokenOutput = { location: LocationPublicRef; data: PtyTicketConnectToken }

/** CredentialListOutput — documented for Open MAGO Kit API/type reference. */
export type CredentialListOutput = { data: Array<CredentialEntry> }["data"]

/** CredentialCreateInput — documented for Open MAGO Kit API/type reference. */
export type CredentialCreateInput = {
  readonly id?: string | undefined
  readonly integrationID: string
  readonly label?: string | undefined
  readonly value:
    | {
        readonly type: "oauth"
        readonly methodID: string
        readonly refresh: string
        readonly access: string
        readonly expires: number
        readonly metadata?: { readonly [x: string]: JsonValue }
      }
    | { readonly type: "key"; readonly key: string; readonly metadata?: { readonly [x: string]: JsonValue } }
    | { readonly type: "external"; readonly methodID: string; readonly metadata?: { readonly [x: string]: JsonValue } }
  readonly activate?: boolean | undefined
}

/** CredentialCreateOutput — documented for Open MAGO Kit API/type reference. */
export type CredentialCreateOutput = { data: CredentialEntry }["data"]

/** CredentialUpdateInput — documented for Open MAGO Kit API/type reference. */
export type CredentialUpdateInput = { readonly credentialID: string; readonly label: string }

/** CredentialUpdateOutput — documented for Open MAGO Kit API/type reference. */
export type CredentialUpdateOutput = void

/** CredentialActivateInput — documented for Open MAGO Kit API/type reference. */
export type CredentialActivateInput = { readonly credentialID: string }

/** CredentialActivateOutput — documented for Open MAGO Kit API/type reference. */
export type CredentialActivateOutput = void

/** CredentialRemoveInput — documented for Open MAGO Kit API/type reference. */
export type CredentialRemoveInput = { readonly credentialID: string }

/** CredentialRemoveOutput — documented for Open MAGO Kit API/type reference. */
export type CredentialRemoveOutput = void

/** ProjectListInput — documented for Open MAGO Kit API/type reference. */
export type ProjectListInput = { readonly archived?: boolean | undefined }

/** ProjectListOutput — documented for Open MAGO Kit API/type reference. */
export type ProjectListOutput = Array<Project>

/** ProjectUpdateInput — documented for Open MAGO Kit API/type reference. */
export type ProjectUpdateInput = {
  readonly projectID: string
  readonly canonical?: string | undefined
  readonly name?: string | undefined
  readonly icon?: { readonly url?: string; readonly override?: string; readonly color?: string } | undefined
  readonly commands?: { readonly start?: string } | undefined
}

/** ProjectUpdateOutput — documented for Open MAGO Kit API/type reference. */
export type ProjectUpdateOutput = Project

/** FormListInput — documented for Open MAGO Kit API/type reference. */
export type FormListInput = { readonly location?: { readonly directory?: string | undefined } | undefined }

/** FormListOutput — documented for Open MAGO Kit API/type reference. */
export type FormListOutput = { location: LocationPublicRef; data: Array<FormInfo> }

/** PermissionRequestListInput — documented for Open MAGO Kit API/type reference. */
export type PermissionRequestListInput = { readonly location?: { readonly directory?: string | undefined } | undefined }

/** PermissionRequestListOutput — documented for Open MAGO Kit API/type reference. */
export type PermissionRequestListOutput = { location: LocationPublicRef; data: Array<PermissionRequest> }

/** PermissionSavedListInput — documented for Open MAGO Kit API/type reference. */
export type PermissionSavedListInput = { readonly projectID?: string | undefined }

/** PermissionSavedListOutput — documented for Open MAGO Kit API/type reference. */
export type PermissionSavedListOutput = { data: Array<PermissionSavedInfo> }["data"]

/** PermissionSavedUpdateInput — documented for Open MAGO Kit API/type reference. */
export type PermissionSavedUpdateInput = {
  readonly id: string
  readonly action?: string | undefined
  readonly resource?: string | undefined
}

/** PermissionSavedUpdateOutput — documented for Open MAGO Kit API/type reference. */
export type PermissionSavedUpdateOutput = { data: PermissionSavedInfo }["data"]

/** PermissionSavedRemoveInput — documented for Open MAGO Kit API/type reference. */
export type PermissionSavedRemoveInput = { readonly id: string }

/** PermissionSavedRemoveOutput — documented for Open MAGO Kit API/type reference. */
export type PermissionSavedRemoveOutput = void

/** PermissionCreateInput — documented for Open MAGO Kit API/type reference. */
export type PermissionCreateInput = {
  readonly sessionID: string
  readonly id?: string | null | undefined
  readonly action: string
  readonly resources: ReadonlyArray<string>
  readonly save?: ReadonlyArray<string> | undefined
  readonly metadata?: { readonly [x: string]: JsonValue } | undefined
  readonly source?: { readonly type: "tool"; readonly messageID: string; readonly id: string } | undefined
  readonly agent?: string | null | undefined
}

/** PermissionCreateOutput — documented for Open MAGO Kit API/type reference. */
export type PermissionCreateOutput = { data: { id: PermissionID; effect: PermissionEffect } }["data"]

/** PermissionListInput — documented for Open MAGO Kit API/type reference. */
export type PermissionListInput = { readonly sessionID: string }

/** PermissionListOutput — documented for Open MAGO Kit API/type reference. */
export type PermissionListOutput = { data: Array<PermissionRequest> }["data"]

/** PermissionGetInput — documented for Open MAGO Kit API/type reference. */
export type PermissionGetInput = { readonly sessionID: string; readonly requestID: string }

/** PermissionGetOutput — documented for Open MAGO Kit API/type reference. */
export type PermissionGetOutput = { data: PermissionRequest }["data"]

/** PermissionReplyInput — documented for Open MAGO Kit API/type reference. */
export type PermissionReplyInput = {
  readonly sessionID: string
  readonly requestID: string
  readonly decision: "once" | "always" | "reject"
  readonly message?: string | undefined
}

/** PermissionReplyOutput — documented for Open MAGO Kit API/type reference. */
export type PermissionReplyOutput = void

/** FileReadInput — documented for Open MAGO Kit API/type reference. */
export type FileReadInput = {
  readonly location?: { readonly directory?: string | undefined } | undefined
  readonly path: string
}

/** FileReadOutput — documented for Open MAGO Kit API/type reference. */
export type FileReadOutput = globalThis.Uint8Array

/** FileListInput — documented for Open MAGO Kit API/type reference. */
export type FileListInput = {
  readonly location?: { readonly directory?: string | undefined } | undefined
  readonly path?: string | undefined
}

/** FileListOutput — documented for Open MAGO Kit API/type reference. */
export type FileListOutput = { location: LocationPublicRef; data: Array<FileSystemEntry> }

/** FileFindInput — documented for Open MAGO Kit API/type reference. */
export type FileFindInput = {
  readonly location?: { readonly directory?: string | undefined } | undefined
  readonly query: string
  readonly type?: "file" | "directory" | undefined
  readonly limit?: number | undefined
}

/** FileFindOutput — documented for Open MAGO Kit API/type reference. */
export type FileFindOutput = { location: LocationPublicRef; data: Array<FileSystemEntry> }

/** ExperimentalFileWriteInput — documented for Open MAGO Kit API/type reference. */
export type ExperimentalFileWriteInput = {
  readonly location?: { readonly directory?: string | undefined } | undefined
  readonly path: string
  readonly payload: globalThis.Uint8Array | globalThis.Blob
}

/** ExperimentalFileWriteOutput — documented for Open MAGO Kit API/type reference. */
export type ExperimentalFileWriteOutput = { location: LocationPublicRef; data: FileSystemWrite }

/** ExperimentalFileWatchInput — documented for Open MAGO Kit API/type reference. */
export type ExperimentalFileWatchInput = {
  readonly location?: { readonly directory?: string | undefined } | undefined
  readonly path: string
}

/** ExperimentalFileWatchOutput — documented for Open MAGO Kit API/type reference. */
export type ExperimentalFileWatchOutput = void

/** ExperimentalFileUnwatchInput — documented for Open MAGO Kit API/type reference. */
export type ExperimentalFileUnwatchInput = {
  readonly location?: { readonly directory?: string | undefined } | undefined
  readonly path: string
}

/** ExperimentalFileUnwatchOutput — documented for Open MAGO Kit API/type reference. */
export type ExperimentalFileUnwatchOutput = void

/** CommandListInput — documented for Open MAGO Kit API/type reference. */
export type CommandListInput = { readonly location?: { readonly directory?: string | undefined } | undefined }

/** CommandListOutput — documented for Open MAGO Kit API/type reference. */
export type CommandListOutput = { location: LocationPublicRef; data: Array<CommandInfo> }

/** SkillListInput — documented for Open MAGO Kit API/type reference. */
export type SkillListInput = { readonly location?: { readonly directory?: string | undefined } | undefined }

/** SkillListOutput — documented for Open MAGO Kit API/type reference. */
export type SkillListOutput = { location: LocationPublicRef; data: Array<SkillInfo> }

/** ExperimentalSkillFileInput — documented for Open MAGO Kit API/type reference. */
export type ExperimentalSkillFileInput = {
  readonly skillID: string
  readonly location?: { readonly directory?: string | undefined } | undefined
  readonly path: string
}

/** ExperimentalSkillFileOutput — documented for Open MAGO Kit API/type reference. */
export type ExperimentalSkillFileOutput = globalThis.Uint8Array

/** RpcCallInput — documented for Open MAGO Kit API/type reference. */
export type RpcCallInput = {
  readonly rpcID: string
  readonly method: string
  readonly location?: { readonly directory?: string | undefined } | undefined
  readonly input?: JsonValue | undefined
}

/** RpcCallOutput — documented for Open MAGO Kit API/type reference. */
export type RpcCallOutput = RpcOutput

/** EventSubscribeInput — documented for Open MAGO Kit API/type reference. */
export type EventSubscribeInput = {
  readonly types?:
    | ReadonlyArray<
        | "location.shutdown"
        | "models-dev.refreshed"
        | "credential.updated"
        | "credential.switched"
        | "integration.updated"
        | "provider.updated"
        | "model.updated"
        | "agent.updated"
        | "session.created"
        | "session.agent.selected"
        | "session.model.selected"
        | "session.moved"
        | "session.renamed"
        | "session.metadata.updated"
        | "session.permissions"
        | "session.viewed"
        | "session.archived"
        | "session.unarchived"
        | "session.usage.updated"
        | "session.deleted"
        | "session.forked"
        | "session.inbox.delivered"
        | "session.inbox.enqueued"
        | "session.inbox.cancelled"
        | "session.inbox.delivery.changed"
        | "session.execution.started"
        | "session.execution.succeeded"
        | "session.execution.failed"
        | "session.execution.interrupted"
        | "session.instructions.updated"
        | "session.synthetic"
        | "session.skill.activated"
        | "session.shell.started"
        | "session.shell.ended"
        | "session.step.started"
        | "session.step.first-token"
        | "session.step.streamed"
        | "session.step.ended"
        | "session.step.failed"
        | "session.text.started"
        | "session.text.delta"
        | "session.text.ended"
        | "session.reasoning.started"
        | "session.reasoning.delta"
        | "session.reasoning.ended"
        | "session.tool.input.started"
        | "session.tool.input.delta"
        | "session.tool.input.ended"
        | "session.tool.called"
        | "session.tool.progress"
        | "session.tool.success"
        | "session.tool.failed"
        | "session.retry.scheduled"
        | "session.compaction.started"
        | "session.compaction.delta"
        | "session.compaction.ended"
        | "session.compaction.failed"
        | "session.revert.staged"
        | "session.revert.cleared"
        | "session.revert.committed"
        | "filesystem.changed"
        | "reference.updated"
        | "permission.asked"
        | "permission.replied"
        | "plugin.updated"
        | "project.updated"
        | "worktree.updated"
        | "worktree.resolved"
        | "command.updated"
        | "config.updated"
        | "skill.updated"
        | "pty.created"
        | "pty.updated"
        | "pty.exited"
        | "pty.deleted"
        | "persistent-pty.added"
        | "persistent-pty.removed"
        | "persistent-pty.updated"
        | "shell.created"
        | "shell.exited"
        | "shell.deleted"
        | "experimental.job.updated"
        | "form.created"
        | "form.replied"
        | "form.cancelled"
        | "websearch.updated"
        | "experimental.push.updated"
        | "artifact.updated"
        | "session.status"
        | "session.idle"
        | "tui.prompt.append"
        | "tui.command.execute"
        | "tui.toast.show"
        | "tui.session.select"
        | "installation.updated"
        | "installation.update-available"
        | "vcs.branch.updated"
        | "mcp.status.changed"
        | "mcp.resources.changed"
        | "experimental.mcp.event"
        | `${"rpc."}${string}`
      >
    | undefined
}

/** EventSubscribeOutput — documented for Open MAGO Kit API/type reference. */
export type EventSubscribeOutput = V2Event

/** PtyListInput — documented for Open MAGO Kit API/type reference. */
export type PtyListInput = { readonly location?: { readonly directory?: string | undefined } | undefined }

/** PtyListOutput — documented for Open MAGO Kit API/type reference. */
export type PtyListOutput = { location: LocationPublicRef; data: Array<Pty> }

/** PtyCreateInput — documented for Open MAGO Kit API/type reference. */
export type PtyCreateInput = {
  readonly location?: { readonly directory?: string | undefined } | undefined
  readonly command?: string | undefined
  readonly args?: ReadonlyArray<string> | undefined
  readonly cwd?: string | undefined
  readonly title?: string | undefined
  readonly env?: { readonly [x: string]: string } | undefined
}

/** PtyCreateOutput — documented for Open MAGO Kit API/type reference. */
export type PtyCreateOutput = { location: LocationPublicRef; data: Pty }

/** PtyGetInput — documented for Open MAGO Kit API/type reference. */
export type PtyGetInput = {
  readonly ptyID: string
  readonly location?: { readonly directory?: string | undefined } | undefined
}

/** PtyGetOutput — documented for Open MAGO Kit API/type reference. */
export type PtyGetOutput = { location: LocationPublicRef; data: Pty }

/** PtyUpdateInput — documented for Open MAGO Kit API/type reference. */
export type PtyUpdateInput = {
  readonly ptyID: string
  readonly location?: { readonly directory?: string | undefined } | undefined
  readonly title?: string | undefined
  readonly size?: { readonly rows: number; readonly cols: number } | undefined
}

/** PtyUpdateOutput — documented for Open MAGO Kit API/type reference. */
export type PtyUpdateOutput = { location: LocationPublicRef; data: Pty }

/** PtyRemoveInput — documented for Open MAGO Kit API/type reference. */
export type PtyRemoveInput = {
  readonly ptyID: string
  readonly location?: { readonly directory?: string | undefined } | undefined
}

/** PtyRemoveOutput — documented for Open MAGO Kit API/type reference. */
export type PtyRemoveOutput = void

/** PtyConnectTokenInput — documented for Open MAGO Kit API/type reference. */
export type PtyConnectTokenInput = {
  readonly ptyID: string
  readonly location?: { readonly directory?: string | undefined } | undefined
  readonly "x-opencode-ticket"?: string | undefined
}

/** PtyConnectTokenOutput — documented for Open MAGO Kit API/type reference. */
export type PtyConnectTokenOutput = { location: LocationPublicRef; data: PtyTicketConnectToken }

/** ExperimentalPersistentPtyReadInput — documented for Open MAGO Kit API/type reference. */
export type ExperimentalPersistentPtyReadInput = { readonly sessionID: string; readonly lines?: number | undefined }

/** ExperimentalPersistentPtyReadOutput — documented for Open MAGO Kit API/type reference. */
export type ExperimentalPersistentPtyReadOutput = { data: PersistentPtyReadResult | null }["data"]

/** ExperimentalPersistentPtyListInput — documented for Open MAGO Kit API/type reference. */
export type ExperimentalPersistentPtyListInput = { readonly sessionID: string }

/** ExperimentalPersistentPtyListOutput — documented for Open MAGO Kit API/type reference. */
export type ExperimentalPersistentPtyListOutput = { data: Array<PersistentPtyInfo> }["data"]

/** ExperimentalPersistentPtyCreateInput — documented for Open MAGO Kit API/type reference. */
export type ExperimentalPersistentPtyCreateInput = {
  readonly sessionID: string
  readonly command?: string | undefined
  readonly args: ReadonlyArray<string>
  readonly cwd?: string | undefined
  readonly title: string
  readonly env: { readonly [x: string]: string }
  readonly size?: { readonly cols: number; readonly rows: number } | undefined
}

/** ExperimentalPersistentPtyCreateOutput — documented for Open MAGO Kit API/type reference. */
export type ExperimentalPersistentPtyCreateOutput = { data: PersistentPtyInfo }["data"]

/** ExperimentalPersistentPtyShutdownOutput — documented for Open MAGO Kit API/type reference. */
export type ExperimentalPersistentPtyShutdownOutput = void

/** ExperimentalPersistentPtyHandoffOutput — documented for Open MAGO Kit API/type reference. */
export type ExperimentalPersistentPtyHandoffOutput = { handoff: PersistentPtyHandoff | null }

/** ExperimentalPersistentPtyGetInput — documented for Open MAGO Kit API/type reference. */
export type ExperimentalPersistentPtyGetInput = { readonly ptyID: string }

/** ExperimentalPersistentPtyGetOutput — documented for Open MAGO Kit API/type reference. */
export type ExperimentalPersistentPtyGetOutput = { data: PersistentPtyInfo }["data"]

/** ExperimentalPersistentPtyUpdateInput — documented for Open MAGO Kit API/type reference. */
export type ExperimentalPersistentPtyUpdateInput = {
  readonly ptyID: string
  readonly attachmentID?: string | undefined
  readonly size?: { readonly cols: number; readonly rows: number } | undefined
  readonly title?: string | null | undefined
}

/** ExperimentalPersistentPtyUpdateOutput — documented for Open MAGO Kit API/type reference. */
export type ExperimentalPersistentPtyUpdateOutput = { data: PersistentPtyInfo }["data"]

/** ExperimentalPersistentPtySnapshotInput — documented for Open MAGO Kit API/type reference. */
export type ExperimentalPersistentPtySnapshotInput = { readonly ptyID: string }

/** ExperimentalPersistentPtySnapshotOutput — documented for Open MAGO Kit API/type reference. */
export type ExperimentalPersistentPtySnapshotOutput = { data: PersistentPtySnapshot }["data"]

/** ExperimentalPersistentPtyRemoveInput — documented for Open MAGO Kit API/type reference. */
export type ExperimentalPersistentPtyRemoveInput = { readonly ptyID: string }

/** ExperimentalPersistentPtyRemoveOutput — documented for Open MAGO Kit API/type reference. */
export type ExperimentalPersistentPtyRemoveOutput = void

/** ExperimentalPersistentPtyConnectTokenInput — documented for Open MAGO Kit API/type reference. */
export type ExperimentalPersistentPtyConnectTokenInput = {
  readonly ptyID: string
  readonly "x-opencode-ticket"?: string | undefined
}

/** ExperimentalPersistentPtyConnectTokenOutput — documented for Open MAGO Kit API/type reference. */
export type ExperimentalPersistentPtyConnectTokenOutput = { data: PtyTicketConnectToken }["data"]

/** ExperimentalMediaGetInput — documented for Open MAGO Kit API/type reference. */
export type ExperimentalMediaGetInput = { readonly hash: string }

/** ExperimentalMediaGetOutput — documented for Open MAGO Kit API/type reference. */
export type ExperimentalMediaGetOutput = globalThis.Uint8Array

/** ExperimentalBlobGetInput — documented for Open MAGO Kit API/type reference. */
export type ExperimentalBlobGetInput = { readonly id: string }

/** ExperimentalBlobGetOutput — documented for Open MAGO Kit API/type reference. */
export type ExperimentalBlobGetOutput = globalThis.Uint8Array

/** ExperimentalBrowserTunnelOutput — documented for Open MAGO Kit API/type reference. */
export type ExperimentalBrowserTunnelOutput = boolean

/** ExperimentalAutomationCreateInput — documented for Open MAGO Kit API/type reference. */
export type ExperimentalAutomationCreateInput = {
  readonly sessionID?: string | undefined
  readonly directory?: string | undefined
  readonly name: string
  readonly trigger:
    | { readonly type: "at"; readonly at: string; readonly tz?: string }
    | { readonly type: "every"; readonly every: string; readonly tz?: string }
    | { readonly type: "cron"; readonly cron: string; readonly tz?: string }
    | {
        readonly type: "event"
        readonly server: string
        readonly event: string
        readonly args?: { readonly [x: string]: JsonValue }
      }
  readonly action:
    | {
        readonly type: "prompt"
        readonly prompt: string
        readonly to?:
          | { readonly session: string; readonly subagent?: never }
          | { readonly subagent: string; readonly session?: never }
      }
    | { readonly type: "code"; readonly code: string; readonly args?: JsonValue }
    | { readonly type: "shell"; readonly command: string }
  readonly expires?: string | undefined
}

/** ExperimentalAutomationCreateOutput — documented for Open MAGO Kit API/type reference. */
export type ExperimentalAutomationCreateOutput = { data: AutomationInfo }["data"]

/** ExperimentalAutomationListInput — documented for Open MAGO Kit API/type reference. */
export type ExperimentalAutomationListInput = {
  readonly sessionID?: string | undefined
  readonly directory?: string | undefined
}

/** ExperimentalAutomationListOutput — documented for Open MAGO Kit API/type reference. */
export type ExperimentalAutomationListOutput = { data: Array<AutomationInfo> }["data"]

/** ExperimentalAutomationGetInput — documented for Open MAGO Kit API/type reference. */
export type ExperimentalAutomationGetInput = { readonly automationID: string }

/** ExperimentalAutomationGetOutput — documented for Open MAGO Kit API/type reference. */
export type ExperimentalAutomationGetOutput = { data: AutomationInfo }["data"]

/** ExperimentalAutomationPauseInput — documented for Open MAGO Kit API/type reference. */
export type ExperimentalAutomationPauseInput = { readonly automationID: string }

/** ExperimentalAutomationPauseOutput — documented for Open MAGO Kit API/type reference. */
export type ExperimentalAutomationPauseOutput = { data: AutomationInfo }["data"]

/** ExperimentalAutomationResumeInput — documented for Open MAGO Kit API/type reference. */
export type ExperimentalAutomationResumeInput = { readonly automationID: string }

/** ExperimentalAutomationResumeOutput — documented for Open MAGO Kit API/type reference. */
export type ExperimentalAutomationResumeOutput = { data: AutomationInfo }["data"]

/** ExperimentalAutomationDeleteInput — documented for Open MAGO Kit API/type reference. */
export type ExperimentalAutomationDeleteInput = { readonly automationID: string }

/** ExperimentalAutomationDeleteOutput — documented for Open MAGO Kit API/type reference. */
export type ExperimentalAutomationDeleteOutput = void

/** ExperimentalArtifactsProvidersInput — documented for Open MAGO Kit API/type reference. */
export type ExperimentalArtifactsProvidersInput = {
  readonly location?: { readonly directory?: string | undefined } | undefined
}

/** ExperimentalArtifactsProvidersOutput — documented for Open MAGO Kit API/type reference. */
export type ExperimentalArtifactsProvidersOutput = { location: LocationPublicRef; data: Array<ArtifactProvider> }

/** ExperimentalArtifactsListInput — documented for Open MAGO Kit API/type reference. */
export type ExperimentalArtifactsListInput = {
  readonly location?: { readonly directory?: string | undefined } | undefined
  readonly sessionID?: string | undefined
  readonly provider?: string | undefined
}

/** ExperimentalArtifactsListOutput — documented for Open MAGO Kit API/type reference. */
export type ExperimentalArtifactsListOutput = { location: LocationPublicRef; data: Array<ArtifactInfo> }

/** ExperimentalArtifactsCreateInput — documented for Open MAGO Kit API/type reference. */
export type ExperimentalArtifactsCreateInput = {
  readonly location?: { readonly directory?: string | undefined } | undefined
  readonly title: string
  readonly files: { readonly [x: string]: string }
  readonly entry?: string | undefined
  readonly provider?: string | undefined
  readonly sessionID?: string | undefined
}

/** ExperimentalArtifactsCreateOutput — documented for Open MAGO Kit API/type reference. */
export type ExperimentalArtifactsCreateOutput = { location: LocationPublicRef; data: ArtifactInfo }

/** ExperimentalArtifactsGetInput — documented for Open MAGO Kit API/type reference. */
export type ExperimentalArtifactsGetInput = {
  readonly artifactID: string
  readonly location?: { readonly directory?: string | undefined } | undefined
}

/** ExperimentalArtifactsGetOutput — documented for Open MAGO Kit API/type reference. */
export type ExperimentalArtifactsGetOutput = { location: LocationPublicRef; data: ArtifactContent }

/** ExperimentalArtifactsUpdateInput — documented for Open MAGO Kit API/type reference. */
export type ExperimentalArtifactsUpdateInput = {
  readonly artifactID: string
  readonly location?: { readonly directory?: string | undefined } | undefined
  readonly title?: string | undefined
  readonly files: { readonly [x: string]: string }
  readonly entry?: string | undefined
  readonly sessionID?: string | undefined
}

/** ExperimentalArtifactsUpdateOutput — documented for Open MAGO Kit API/type reference. */
export type ExperimentalArtifactsUpdateOutput = { location: LocationPublicRef; data: ArtifactInfo }

/** ExperimentalArtifactsDeleteInput — documented for Open MAGO Kit API/type reference. */
export type ExperimentalArtifactsDeleteInput = {
  readonly artifactID: string
  readonly location?: { readonly directory?: string | undefined } | undefined
}

/** ExperimentalArtifactsDeleteOutput — documented for Open MAGO Kit API/type reference. */
export type ExperimentalArtifactsDeleteOutput = void

/** ExperimentalArtifactsViewInput — documented for Open MAGO Kit API/type reference. */
export type ExperimentalArtifactsViewInput = {
  readonly artifactID: string
  readonly location?: { readonly directory?: string | undefined } | undefined
  readonly path: string
}

/** ExperimentalArtifactsViewOutput — documented for Open MAGO Kit API/type reference. */
export type ExperimentalArtifactsViewOutput = globalThis.Uint8Array

/** ExperimentalJobListInput — documented for Open MAGO Kit API/type reference. */
export type ExperimentalJobListInput = {
  readonly sessionID?: string | undefined
  readonly kind?: ("shell" | "subagent" | "image" | "video" | "codemode") | undefined
  readonly status?: ("running" | "completed" | "error" | "cancelled") | undefined
  readonly descendants?: boolean | undefined
}

/** ExperimentalJobListOutput — documented for Open MAGO Kit API/type reference. */
export type ExperimentalJobListOutput = { data: Array<JobInfo> }["data"]

/** ExperimentalJobCancelInput — documented for Open MAGO Kit API/type reference. */
export type ExperimentalJobCancelInput = { readonly id: string }

/** ExperimentalJobCancelOutput — documented for Open MAGO Kit API/type reference. */
export type ExperimentalJobCancelOutput = void

/** ExperimentalMachineListOutput — documented for Open MAGO Kit API/type reference. */
export type ExperimentalMachineListOutput = { data: Array<MachineInfo> }["data"]

/** ExperimentalMachineAddInput — documented for Open MAGO Kit API/type reference. */
export type ExperimentalMachineAddInput = {
  readonly name: string
  readonly reach: ReadonlyArray<{ readonly type: "url"; readonly url: string }>
  readonly replace?: boolean | undefined
}

/** ExperimentalMachineAddOutput — documented for Open MAGO Kit API/type reference. */
export type ExperimentalMachineAddOutput = { data: MachineInvite }["data"]

/** ExperimentalMachineRemoveInput — documented for Open MAGO Kit API/type reference. */
export type ExperimentalMachineRemoveInput = { readonly name: string }

/** ExperimentalMachineRemoveOutput — documented for Open MAGO Kit API/type reference. */
export type ExperimentalMachineRemoveOutput = void

/** ExperimentalPushGetOutput — documented for Open MAGO Kit API/type reference. */
export type ExperimentalPushGetOutput = { data: PushInfo }["data"]

/** ExperimentalPushDeviceRegisterInput — documented for Open MAGO Kit API/type reference. */
export type ExperimentalPushDeviceRegisterInput = {
  readonly deviceID: string
  readonly callbackURL: string
  readonly expiresAt: number
  readonly publicKey: string
  readonly platform: "android" | "ios"
  readonly name: string
  readonly settings?: { readonly default: "all" | "attention" | "none" } | undefined
}

/** ExperimentalPushDeviceRegisterOutput — documented for Open MAGO Kit API/type reference. */
export type ExperimentalPushDeviceRegisterOutput = { data: PushRegistered }["data"]

/** ExperimentalPushDeviceRemoveInput — documented for Open MAGO Kit API/type reference. */
export type ExperimentalPushDeviceRemoveInput = { readonly deviceID: string }

/** ExperimentalPushDeviceRemoveOutput — documented for Open MAGO Kit API/type reference. */
export type ExperimentalPushDeviceRemoveOutput = void

/** ExperimentalPushDeviceUpdateInput — documented for Open MAGO Kit API/type reference. */
export type ExperimentalPushDeviceUpdateInput = {
  readonly deviceID: string
  readonly paused?: boolean | undefined
  readonly settings?: { readonly default: "all" | "attention" | "none" } | undefined
}

/** ExperimentalPushDeviceUpdateOutput — documented for Open MAGO Kit API/type reference. */
export type ExperimentalPushDeviceUpdateOutput = { data: PushDevice }["data"]

/** ExperimentalPushDeviceSessionSetInput — documented for Open MAGO Kit API/type reference. */
export type ExperimentalPushDeviceSessionSetInput = {
  readonly deviceID: string
  readonly sessionID: string
  readonly level: "all" | "attention" | "none"
  readonly until?: number | undefined
}

/** ExperimentalPushDeviceSessionSetOutput — documented for Open MAGO Kit API/type reference. */
export type ExperimentalPushDeviceSessionSetOutput = { data: PushBell }["data"]

/** ExperimentalPushDeviceSessionRemoveInput — documented for Open MAGO Kit API/type reference. */
export type ExperimentalPushDeviceSessionRemoveInput = { readonly deviceID: string; readonly sessionID: string }

/** ExperimentalPushDeviceSessionRemoveOutput — documented for Open MAGO Kit API/type reference. */
export type ExperimentalPushDeviceSessionRemoveOutput = void

/** ExperimentalPushSessionSetInput — documented for Open MAGO Kit API/type reference. */
export type ExperimentalPushSessionSetInput = {
  readonly sessionID: string
  readonly level: "all" | "attention" | "none"
  readonly until?: number | undefined
}

/** ExperimentalPushSessionSetOutput — documented for Open MAGO Kit API/type reference. */
export type ExperimentalPushSessionSetOutput = { data: PushBell }["data"]

/** ExperimentalPushSessionRemoveInput — documented for Open MAGO Kit API/type reference. */
export type ExperimentalPushSessionRemoveInput = { readonly sessionID: string }

/** ExperimentalPushSessionRemoveOutput — documented for Open MAGO Kit API/type reference. */
export type ExperimentalPushSessionRemoveOutput = void

/** ExperimentalPushSettingsSetInput — documented for Open MAGO Kit API/type reference. */
export type ExperimentalPushSettingsSetInput = { readonly paused: boolean; readonly until?: number | undefined }

/** ExperimentalPushSettingsSetOutput — documented for Open MAGO Kit API/type reference. */
export type ExperimentalPushSettingsSetOutput = { data: PushSettings }["data"]

/** ExperimentalSpaceSetInput — documented for Open MAGO Kit API/type reference. */
export type ExperimentalSpaceSetInput = { readonly space: string; readonly key: string; readonly value: string }

/** ExperimentalSpaceSetOutput — documented for Open MAGO Kit API/type reference. */
export type ExperimentalSpaceSetOutput = void

/** ExperimentalSpaceDeleteInput — documented for Open MAGO Kit API/type reference. */
export type ExperimentalSpaceDeleteInput = { readonly space: string; readonly key: string }

/** ExperimentalSpaceDeleteOutput — documented for Open MAGO Kit API/type reference. */
export type ExperimentalSpaceDeleteOutput = void

/** ExperimentalSpaceSyncInput — documented for Open MAGO Kit API/type reference. */
export type ExperimentalSpaceSyncInput = { readonly space: string; readonly cursor?: string | undefined }

/** ExperimentalSpaceSyncOutput — documented for Open MAGO Kit API/type reference. */
export type ExperimentalSpaceSyncOutput = SpacePage

/** ExperimentalSpaceSubscribeInput — documented for Open MAGO Kit API/type reference. */
export type ExperimentalSpaceSubscribeInput = {
  readonly stream: string
  readonly spaces: ReadonlyArray<{ readonly space: string; readonly cursor: string }>
}

/** ExperimentalSpaceSubscribeOutput — documented for Open MAGO Kit API/type reference. */
export type ExperimentalSpaceSubscribeOutput = void

/** ExperimentalSpaceUnsubscribeInput — documented for Open MAGO Kit API/type reference. */
export type ExperimentalSpaceUnsubscribeInput = { readonly stream: string; readonly spaces: ReadonlyArray<string> }

/** ExperimentalSpaceUnsubscribeOutput — documented for Open MAGO Kit API/type reference. */
export type ExperimentalSpaceUnsubscribeOutput = void

/** ExperimentalSpaceResetOutput — documented for Open MAGO Kit API/type reference. */
export type ExperimentalSpaceResetOutput = void

/** ShellListInput — documented for Open MAGO Kit API/type reference. */
export type ShellListInput = { readonly location?: { readonly directory?: string | undefined } | undefined }

/** ShellListOutput — documented for Open MAGO Kit API/type reference. */
export type ShellListOutput = { location: LocationPublicRef; data: Array<ShellInfo1> }

/** ShellCreateInput — documented for Open MAGO Kit API/type reference. */
export type ShellCreateInput = {
  readonly location?: { readonly directory?: string | undefined } | undefined
  readonly command: string
  readonly cwd?: string | undefined
  readonly timeout?: number | undefined
  readonly metadata?: { readonly [x: string]: JsonValue } | undefined
}

/** ShellCreateOutput — documented for Open MAGO Kit API/type reference. */
export type ShellCreateOutput = { location: LocationPublicRef; data: ShellInfo1 }

/** ShellGetInput — documented for Open MAGO Kit API/type reference. */
export type ShellGetInput = {
  readonly id: string
  readonly location?: { readonly directory?: string | undefined } | undefined
}

/** ShellGetOutput — documented for Open MAGO Kit API/type reference. */
export type ShellGetOutput = { location: LocationPublicRef; data: ShellInfo1 }

/** ShellOutputInput — documented for Open MAGO Kit API/type reference. */
export type ShellOutputInput = {
  readonly id: string
  readonly location?: { readonly directory?: string | undefined } | undefined
  readonly cursor?: number | undefined
  readonly limit?: number | undefined
}

/** ShellOutputOutput — documented for Open MAGO Kit API/type reference. */
export type ShellOutputOutput = {
  location: LocationPublicRef
  data: { output: string; cursor: number; size: number; truncated: boolean }
}

/** ShellRemoveInput — documented for Open MAGO Kit API/type reference. */
export type ShellRemoveInput = {
  readonly id: string
  readonly location?: { readonly directory?: string | undefined } | undefined
}

/** ShellRemoveOutput — documented for Open MAGO Kit API/type reference. */
export type ShellRemoveOutput = void

/** ReferenceListInput — documented for Open MAGO Kit API/type reference. */
export type ReferenceListInput = { readonly location?: { readonly directory?: string | undefined } | undefined }

/** ReferenceListOutput — documented for Open MAGO Kit API/type reference. */
export type ReferenceListOutput = { location: LocationPublicRef; data: Array<ReferenceInfo> }

/** WorktreeListInput — documented for Open MAGO Kit API/type reference. */
export type WorktreeListInput = { readonly projectID: string }

/** WorktreeListOutput — documented for Open MAGO Kit API/type reference. */
export type WorktreeListOutput = WorktreeList

/** WorktreeCreateInput — documented for Open MAGO Kit API/type reference. */
export type WorktreeCreateInput = {
  readonly projectID: string
  readonly from?: string | undefined
  readonly branch?: string | undefined
  readonly directory?: string | undefined
  readonly name?: string | undefined
}

/** WorktreeCreateOutput — documented for Open MAGO Kit API/type reference. */
export type WorktreeCreateOutput = WorktreeInfo

/** WorktreeRemoveInput — documented for Open MAGO Kit API/type reference. */
export type WorktreeRemoveInput = { readonly projectID: string; readonly directory: string; readonly force: boolean }

/** WorktreeRemoveOutput — documented for Open MAGO Kit API/type reference. */
export type WorktreeRemoveOutput = void

/** WorktreeRefreshInput — documented for Open MAGO Kit API/type reference. */
export type WorktreeRefreshInput = { readonly projectID: string }

/** WorktreeRefreshOutput — documented for Open MAGO Kit API/type reference. */
export type WorktreeRefreshOutput = void

/** VcsInitInput — documented for Open MAGO Kit API/type reference. */
export type VcsInitInput = {
  readonly location?: { readonly directory?: string | undefined } | undefined
  readonly provider?: string | undefined
}

/** VcsInitOutput — documented for Open MAGO Kit API/type reference. */
export type VcsInitOutput = void

/** VcsGetInput — documented for Open MAGO Kit API/type reference. */
export type VcsGetInput = { readonly location?: { readonly directory?: string | undefined } | undefined }

/** VcsGetOutput — documented for Open MAGO Kit API/type reference. */
export type VcsGetOutput = { location: LocationPublicRef; data: VcsInfo }

/** VcsBaseInput — documented for Open MAGO Kit API/type reference. */
export type VcsBaseInput = { readonly location?: { readonly directory?: string | undefined } | undefined }

/** VcsBaseOutput — documented for Open MAGO Kit API/type reference. */
export type VcsBaseOutput = { location: LocationPublicRef; data: VcsBase | null }

/** VcsStatusInput — documented for Open MAGO Kit API/type reference. */
export type VcsStatusInput = { readonly location?: { readonly directory?: string | undefined } | undefined }

/** VcsStatusOutput — documented for Open MAGO Kit API/type reference. */
export type VcsStatusOutput = { location: LocationPublicRef; data: Array<VcsFileStatus> }

/** VcsBranchListInput — documented for Open MAGO Kit API/type reference. */
export type VcsBranchListInput = {
  readonly location?: { readonly directory?: string | undefined } | undefined
  readonly search?: string | undefined
  readonly limit?: number | undefined
}

/** VcsBranchListOutput — documented for Open MAGO Kit API/type reference. */
export type VcsBranchListOutput = { location: LocationPublicRef; data: VcsBranchList }

/** VcsDiffInput — documented for Open MAGO Kit API/type reference. */
export type VcsDiffInput = {
  readonly location?: { readonly directory?: string | undefined } | undefined
  readonly mode: "working" | "branch" | "committed"
  readonly base?: string | undefined
  readonly context?: number | undefined
  readonly untracked?: ("files" | "folders") | undefined
}

/** VcsDiffOutput — documented for Open MAGO Kit API/type reference. */
export type VcsDiffOutput = { location: LocationPublicRef; data: Array<FileDiffInfo> }

/** DebugHeapDumpInput — documented for Open MAGO Kit API/type reference. */
export type DebugHeapDumpInput = { readonly directory?: string | undefined }

/** DebugHeapDumpOutput — documented for Open MAGO Kit API/type reference. */
export type DebugHeapDumpOutput = {
  path: string
  pid: number
  memory: { rss: number; heapTotal: number; heapUsed: number; external: number; arrayBuffers: number }
}

/** DebugLocationListOutput — documented for Open MAGO Kit API/type reference. */
export type DebugLocationListOutput = Array<LocationPublicRef>

/** DebugLocationEvictInput — documented for Open MAGO Kit API/type reference. */
export type DebugLocationEvictInput = { readonly location?: { readonly directory?: string | undefined } | undefined }

/** DebugLocationEvictOutput — documented for Open MAGO Kit API/type reference. */
export type DebugLocationEvictOutput = void

/** ExperimentalMigrationV1StatusOutput — documented for Open MAGO Kit API/type reference. */
export type ExperimentalMigrationV1StatusOutput =
  | { status: "required" | "completed" }
  | { status: "running"; progress: { label: string; numerator?: number | undefined; denominator?: number | undefined } }
  | { status: "error"; error: string }

/** WebsearchProvidersInput — documented for Open MAGO Kit API/type reference. */
export type WebsearchProvidersInput = { readonly location?: { readonly directory?: string | undefined } | undefined }

/** WebsearchProvidersOutput — documented for Open MAGO Kit API/type reference. */
export type WebsearchProvidersOutput = { location: LocationPublicRef; data: Array<WebSearchProvider> }

/** WebsearchQueryInput — documented for Open MAGO Kit API/type reference. */
export type WebsearchQueryInput = {
  readonly location?: { readonly directory?: string | undefined } | undefined
  readonly query: string
  readonly providerID?: string | undefined
}

/** WebsearchQueryOutput — documented for Open MAGO Kit API/type reference. */
export type WebsearchQueryOutput = {
  location: LocationPublicRef
  data: { providerID: WebSearchID; results: Array<WebSearchResult> }
}

/** ExperimentalUsageLimitsInput — documented for Open MAGO Kit API/type reference. */
export type ExperimentalUsageLimitsInput = {
  readonly location?: { readonly directory?: string | undefined } | undefined
}

/** ExperimentalUsageLimitsOutput — documented for Open MAGO Kit API/type reference. */
export type ExperimentalUsageLimitsOutput = { location: LocationPublicRef; data: UsageLimitsInfo | null }

/** ExperimentalFlagGetInput — documented for Open MAGO Kit API/type reference. */
export type ExperimentalFlagGetInput = { readonly location?: { readonly directory?: string | undefined } | undefined }

/** ExperimentalFlagGetOutput — documented for Open MAGO Kit API/type reference. */
export type ExperimentalFlagGetOutput = { location: LocationPublicRef; data: { [x: string]: boolean } }

/** ConfigGetInput — documented for Open MAGO Kit API/type reference. */
export type ConfigGetInput = { readonly location?: { readonly directory?: string | undefined } | undefined }

/** ConfigGetOutput — documented for Open MAGO Kit API/type reference. */
export type ConfigGetOutput = Array<ConfigEntry>

/** ConfigShellsOutput — documented for Open MAGO Kit API/type reference. */
export type ConfigShellsOutput = Array<ConfigShellOption>

/** ExperimentalConfigUpdateInput — documented for Open MAGO Kit API/type reference. */
export type ExperimentalConfigUpdateInput = { readonly shell: string | null }

/** ExperimentalConfigUpdateOutput — documented for Open MAGO Kit API/type reference. */
export type ExperimentalConfigUpdateOutput = void

/** @deprecated Use `ExperimentalSessionStatsInput`. Removed in the next minor. */
export type SessionStatsInput = ExperimentalSessionStatsInput

/** @deprecated Use `ExperimentalSessionStatsOutput`. Removed in the next minor. */
export type SessionStatsOutput = ExperimentalSessionStatsOutput

/** @deprecated Use `ExperimentalSessionImportInput`. Removed in the next minor. */
export type SessionImportInput = ExperimentalSessionImportInput

/** @deprecated Use `ExperimentalSessionImportOutput`. Removed in the next minor. */
export type SessionImportOutput = ExperimentalSessionImportOutput

/** @deprecated Use `ExperimentalSessionExportInput`. Removed in the next minor. */
export type SessionExportInput = ExperimentalSessionExportInput

/** @deprecated Use `ExperimentalSessionExportOutput`. Removed in the next minor. */
export type SessionExportOutput = ExperimentalSessionExportOutput

/** @deprecated Use `ExperimentalSessionSkillInput`. Removed in the next minor. */
export type SessionSkillInput = ExperimentalSessionSkillInput

/** @deprecated Use `ExperimentalSessionSkillOutput`. Removed in the next minor. */
export type SessionSkillOutput = ExperimentalSessionSkillOutput

/** @deprecated Use `ExperimentalSessionWaitInput`. Removed in the next minor. */
export type SessionWaitInput = ExperimentalSessionWaitInput

/** @deprecated Use `ExperimentalSessionWaitOutput`. Removed in the next minor. */
export type SessionWaitOutput = ExperimentalSessionWaitOutput

/** @deprecated Use `ExperimentalSessionInstructionsEntryListInput`. Removed in the next minor. */
export type SessionInstructionsEntryListInput = ExperimentalSessionInstructionsEntryListInput

/** @deprecated Use `ExperimentalSessionInstructionsEntryListOutput`. Removed in the next minor. */
export type SessionInstructionsEntryListOutput = ExperimentalSessionInstructionsEntryListOutput

/** @deprecated Use `ExperimentalSessionInstructionsEntryPutInput`. Removed in the next minor. */
export type SessionInstructionsEntryPutInput = ExperimentalSessionInstructionsEntryPutInput

/** @deprecated Use `ExperimentalSessionInstructionsEntryPutOutput`. Removed in the next minor. */
export type SessionInstructionsEntryPutOutput = ExperimentalSessionInstructionsEntryPutOutput

/** @deprecated Use `ExperimentalSessionInstructionsEntryRemoveInput`. Removed in the next minor. */
export type SessionInstructionsEntryRemoveInput = ExperimentalSessionInstructionsEntryRemoveInput

/** @deprecated Use `ExperimentalSessionInstructionsEntryRemoveOutput`. Removed in the next minor. */
export type SessionInstructionsEntryRemoveOutput = ExperimentalSessionInstructionsEntryRemoveOutput

/** @deprecated Use `ExperimentalSessionLogInput`. Removed in the next minor. */
export type SessionLogInput = ExperimentalSessionLogInput

/** @deprecated Use `ExperimentalSessionLogOutput`. Removed in the next minor. */
export type SessionLogOutput = ExperimentalSessionLogOutput

/** @deprecated Use `ExperimentalGenerateTextInput`. Removed in the next minor. */
export type GenerateTextInput = ExperimentalGenerateTextInput

/** @deprecated Use `ExperimentalGenerateTextOutput`. Removed in the next minor. */
export type GenerateTextOutput = ExperimentalGenerateTextOutput

/** @deprecated Use `ExperimentalGenerateImageInput`. Removed in the next minor. */
export type GenerateImageInput = ExperimentalGenerateImageInput

/** @deprecated Use `ExperimentalGenerateImageOutput`. Removed in the next minor. */
export type GenerateImageOutput = ExperimentalGenerateImageOutput

/** @deprecated Use `ExperimentalGenerateDecisionsInput`. Removed in the next minor. */
export type GenerateDecisionsInput = ExperimentalGenerateDecisionsInput

/** @deprecated Use `ExperimentalGenerateDecisionsOutput`. Removed in the next minor. */
export type GenerateDecisionsOutput = ExperimentalGenerateDecisionsOutput

/** @deprecated Use `ExperimentalVoiceModelsOutput`. Removed in the next minor. */
export type VoiceModelsOutput = ExperimentalVoiceModelsOutput

/** @deprecated Use `ExperimentalVoiceSessionInput`. Removed in the next minor. */
export type VoiceSessionInput = ExperimentalVoiceSessionInput

/** @deprecated Use `ExperimentalVoiceSessionOutput`. Removed in the next minor. */
export type VoiceSessionOutput = ExperimentalVoiceSessionOutput

/** @deprecated Use `ExperimentalIntegrationWellknownAddInput`. Removed in the next minor. */
export type IntegrationWellknownAddInput = ExperimentalIntegrationWellknownAddInput

/** @deprecated Use `ExperimentalIntegrationWellknownAddOutput`. Removed in the next minor. */
export type IntegrationWellknownAddOutput = ExperimentalIntegrationWellknownAddOutput

/** @deprecated Use `ExperimentalMcpAddInput`. Removed in the next minor. */
export type McpAddInput = ExperimentalMcpAddInput

/** @deprecated Use `ExperimentalMcpAddOutput`. Removed in the next minor. */
export type McpAddOutput = ExperimentalMcpAddOutput

/** @deprecated Use `ExperimentalMcpRemoveInput`. Removed in the next minor. */
export type McpRemoveInput = ExperimentalMcpRemoveInput

/** @deprecated Use `ExperimentalMcpRemoveOutput`. Removed in the next minor. */
export type McpRemoveOutput = ExperimentalMcpRemoveOutput

/** @deprecated Use `ExperimentalMcpConnectInput`. Removed in the next minor. */
export type McpConnectInput = ExperimentalMcpConnectInput

/** @deprecated Use `ExperimentalMcpConnectOutput`. Removed in the next minor. */
export type McpConnectOutput = ExperimentalMcpConnectOutput

/** @deprecated Use `ExperimentalMcpDisconnectInput`. Removed in the next minor. */
export type McpDisconnectInput = ExperimentalMcpDisconnectInput

/** @deprecated Use `ExperimentalMcpDisconnectOutput`. Removed in the next minor. */
export type McpDisconnectOutput = ExperimentalMcpDisconnectOutput

/** @deprecated Use `ExperimentalMcpClientTokenInput`. Removed in the next minor. */
export type McpClientTokenInput = ExperimentalMcpClientTokenInput

/** @deprecated Use `ExperimentalMcpClientTokenOutput`. Removed in the next minor. */
export type McpClientTokenOutput = ExperimentalMcpClientTokenOutput

/** @deprecated Use `ExperimentalFileWriteInput`. Removed in the next minor. */
export type FileWriteInput = ExperimentalFileWriteInput

/** @deprecated Use `ExperimentalFileWriteOutput`. Removed in the next minor. */
export type FileWriteOutput = ExperimentalFileWriteOutput

/** @deprecated Use `ExperimentalFileWatchInput`. Removed in the next minor. */
export type FileWatchInput = ExperimentalFileWatchInput

/** @deprecated Use `ExperimentalFileWatchOutput`. Removed in the next minor. */
export type FileWatchOutput = ExperimentalFileWatchOutput

/** @deprecated Use `ExperimentalFileUnwatchInput`. Removed in the next minor. */
export type FileUnwatchInput = ExperimentalFileUnwatchInput

/** @deprecated Use `ExperimentalFileUnwatchOutput`. Removed in the next minor. */
export type FileUnwatchOutput = ExperimentalFileUnwatchOutput

/** @deprecated Use `ExperimentalMigrationV1StatusOutput`. Removed in the next minor. */
export type MigrationV1StatusOutput = ExperimentalMigrationV1StatusOutput

/** @deprecated Use `ExperimentalUsageLimitsInput`. Removed in the next minor. */
export type UsageLimitsInput = ExperimentalUsageLimitsInput

/** @deprecated Use `ExperimentalUsageLimitsOutput`. Removed in the next minor. */
export type UsageLimitsOutput = ExperimentalUsageLimitsOutput

/** @deprecated Use `ExperimentalConfigUpdateInput`. Removed in the next minor. */
export type ConfigUpdateInput = ExperimentalConfigUpdateInput

/** @deprecated Use `ExperimentalConfigUpdateOutput`. Removed in the next minor. */
export type ConfigUpdateOutput = ExperimentalConfigUpdateOutput
