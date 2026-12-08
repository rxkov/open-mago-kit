/**
 * @file packages/client/src/effect/index.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

// TODO: Keep additional network capabilities inside Schema and Protocol as the client grows; /effect must never import
// Core or Server. Preserve these datatype exports so internal model reorganizations do not require caller migrations.
import type { Effect } from "effect"
import type { OpenCode } from "./client.js"

export * from "./generated/index"
/** export — documented for Open MAGO Kit API/type reference. */
export { OpenCode } from "./client.js"
/** export — documented for Open MAGO Kit API/type reference. */
export type {
  AgentApi,
  AppApi,
  CommandApi,
  ConfigApi,
  EventApi,
  IntegrationApi,
  ModelApi,
  PluginApi,
  ProviderApi,
  ReferenceApi,
  RpcApi,
  RpcClient,
  WebSearchApi,
  SessionApi,
  SkillApi,
} from "./api.js"
/** export — documented for Open MAGO Kit API/type reference. */
export { Agent } from "@opencode/schema/agent"
/** export — documented for Open MAGO Kit API/type reference. */
export { Command } from "@opencode/schema/command"
/** export — documented for Open MAGO Kit API/type reference. */
export { Config } from "@opencode/schema/config"
/** export — documented for Open MAGO Kit API/type reference. */
export { Credential } from "@opencode/schema/credential"
/** export — documented for Open MAGO Kit API/type reference. */
export { Event } from "@opencode/schema/event"
/** export — documented for Open MAGO Kit API/type reference. */
export { EventLog } from "@opencode/schema/event-log"
/** export — documented for Open MAGO Kit API/type reference. */
export { FileSystem } from "@opencode/schema/filesystem"
/** export — documented for Open MAGO Kit API/type reference. */
export { Form } from "@opencode/schema/form"
/** export — documented for Open MAGO Kit API/type reference. */
export { Integration } from "@opencode/schema/integration"
/** export — documented for Open MAGO Kit API/type reference. */
export { Location } from "@opencode/schema/location"
/** export — documented for Open MAGO Kit API/type reference. */
export { Model } from "@opencode/schema/model"
/** export — documented for Open MAGO Kit API/type reference. */
export { Permission } from "@opencode/schema/permission"
/** export — documented for Open MAGO Kit API/type reference. */
export { PermissionSaved } from "@opencode/schema/permission-saved"
/** export — documented for Open MAGO Kit API/type reference. */
export { Project } from "@opencode/schema/project"
/** export — documented for Open MAGO Kit API/type reference. */
export { Worktree } from "@opencode/schema/worktree"
/** export — documented for Open MAGO Kit API/type reference. */
export { Vcs } from "@opencode/schema/vcs"
/** export — documented for Open MAGO Kit API/type reference. */
export { Provider } from "@opencode/schema/provider"
/** export — documented for Open MAGO Kit API/type reference. */
export { Pty } from "@opencode/schema/pty"
/** export — documented for Open MAGO Kit API/type reference. */
export { Question } from "@opencode/schema/question"
/** export — documented for Open MAGO Kit API/type reference. */
export { Reference } from "@opencode/schema/reference"
/** export — documented for Open MAGO Kit API/type reference. */
export { WebSearch } from "@opencode/schema/websearch"
/** export — documented for Open MAGO Kit API/type reference. */
export { AbsolutePath, RelativePath } from "@opencode/schema/schema"
/** export — documented for Open MAGO Kit API/type reference. */
export { Session } from "@opencode/schema/session"
/** export — documented for Open MAGO Kit API/type reference. */
export { SessionInbox } from "@opencode/schema/session-inbox"
/** export — documented for Open MAGO Kit API/type reference. */
export { SessionMessage } from "@opencode/schema/session-message"
/** export — documented for Open MAGO Kit API/type reference. */
export { Skill } from "@opencode/schema/skill"
/** export — documented for Open MAGO Kit API/type reference. */
export { Prompt } from "@opencode/schema/prompt"
/** export — documented for Open MAGO Kit API/type reference. */
export { PromptInput } from "@opencode/schema/prompt-input"
/** export — documented for Open MAGO Kit API/type reference. */
export type { OpenCodeEvent } from "@opencode/protocol/groups/event"
/** OpenCodeClient — documented for Open MAGO Kit API/type reference. */
export type OpenCodeClient = Effect.Success<ReturnType<typeof OpenCode.make>>
