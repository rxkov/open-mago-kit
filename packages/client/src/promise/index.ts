/**
 * @file packages/client/src/promise/index.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import type { OpenCode } from "./client.js"

export * from "./generated/index.js"
/** export — documented for Open MAGO Kit API/type reference. */
export { OpenCode } from "./client.js"
/** MediaRequestOptions — documented for Open MAGO Kit API/type reference. */
export { mediaHashFromUri, withMediaRefs, type MediaRequestOptions } from "./media.js"
/** export — documented for Open MAGO Kit API/type reference. */
export type {
  AgentApi,
  CommandApi,
  ConfigApi,
  EventApi,
  IntegrationApi,
  ModelApi,
  PluginApi,
  ProviderApi,
  ReferenceApi,
  RpcApi,
  RpcCallOptions,
  RpcClient,
  RpcEventPayload,
  WebSearchApi,
  SessionApi,
  SkillApi,
} from "./api.js"
/** export — documented for Open MAGO Kit API/type reference. */
export type { EventSubscribeOutput as OpenCodeEvent } from "./generated/types.js"
/** export — documented for Open MAGO Kit API/type reference. */
export type {
  MediaFileAttachment as PromptMediaFileAttachment,
  Attachment as PromptAttachment,
} from "@opencode/schema/prompt"
/** OpenCodeClient — documented for Open MAGO Kit API/type reference. */
export type OpenCodeClient = ReturnType<typeof OpenCode.make>
