/**
 * @file packages/client/src/promise/api.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import type { OpenCode } from "./client.js"

type Client = ReturnType<typeof OpenCode.make>

/** export — documented for Open MAGO Kit API/type reference. */
export type { RpcApi, RpcCallOptions, RpcClient, RpcEventPayload } from "./rpc.js"
/** export — documented for Open MAGO Kit API/type reference. */
export type { SelectedEvent, SubscribeOptions } from "../shared-events.js"

/** AgentApi — documented for Open MAGO Kit API/type reference. */
export type AgentApi = Client["agent"]
/** CommandApi — documented for Open MAGO Kit API/type reference. */
export type CommandApi = Client["command"]
/** ConfigApi — documented for Open MAGO Kit API/type reference. */
export type ConfigApi = Client["config"]
/** CredentialApi — documented for Open MAGO Kit API/type reference. */
export type CredentialApi = Client["credential"]
/** EventApi — documented for Open MAGO Kit API/type reference. */
export type EventApi = Client["event"]
/** @deprecated Use `ExperimentalGenerateApi`. Removed in the next minor. */
export type GenerateApi = Client["generate"]
/** ExperimentalGenerateApi — documented for Open MAGO Kit API/type reference. */
export type ExperimentalGenerateApi = Client["experimental"]["generate"]
/** ExperimentalSessionApi — documented for Open MAGO Kit API/type reference. */
export type ExperimentalSessionApi = Client["experimental"]["session"]
/** IntegrationApi — documented for Open MAGO Kit API/type reference. */
export type IntegrationApi = Client["integration"]
/** McpApi — documented for Open MAGO Kit API/type reference. */
export type McpApi = Client["mcp"]
/** ModelApi — documented for Open MAGO Kit API/type reference. */
export type ModelApi = Client["model"]
/** PluginApi — documented for Open MAGO Kit API/type reference. */
export type PluginApi = Client["plugin"]
/** PermissionApi — documented for Open MAGO Kit API/type reference. */
export type PermissionApi = Client["permission"]
/** ProviderApi — documented for Open MAGO Kit API/type reference. */
export type ProviderApi = Client["provider"]
/** ReferenceApi — documented for Open MAGO Kit API/type reference. */
export type ReferenceApi = Client["reference"]
/** WebSearchApi — documented for Open MAGO Kit API/type reference. */
export type WebSearchApi = Client["websearch"]
/** SessionApi — documented for Open MAGO Kit API/type reference. */
export type SessionApi = Client["session"]
/** SkillApi — documented for Open MAGO Kit API/type reference. */
export type SkillApi = Client["skill"]
/** VcsApi — documented for Open MAGO Kit API/type reference. */
export type VcsApi = Client["vcs"]
/** WorktreeApi — documented for Open MAGO Kit API/type reference. */
export type WorktreeApi = Client["worktree"]
