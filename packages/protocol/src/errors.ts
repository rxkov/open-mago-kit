/**
 * @file packages/protocol/src/errors.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { Schema } from "effect"
import { Skill } from "@opencode/schema/skill"
import { Location } from "@opencode/schema/location"

/** LocationNotFoundError — documented for Open MAGO Kit API/type reference. */
export class LocationNotFoundError extends Schema.TaggedError<LocationNotFoundError>()(
  "LocationNotFoundError",
  { location: Location.PublicRef, message: Schema.String },
  { httpApiStatus: 404 },
) {}

/** InvalidRequestError — documented for Open MAGO Kit API/type reference. */
export class InvalidRequestError extends Schema.TaggedError<InvalidRequestError>()(
  "InvalidRequestError",
  {
    message: Schema.String,
    kind: Schema.optional(Schema.String),
    field: Schema.optional(Schema.String),
  },
  { httpApiStatus: 400 },
) {}

/** RpcError — documented for Open MAGO Kit API/type reference. */
export class RpcError extends Schema.TaggedError<RpcError>()(
  "RpcError",
  {
    type: Schema.String,
    message: Schema.String,
    data: Schema.optional(Schema.Unknown),
  },
  { httpApiStatus: 400 },
) {}

/** RpcInternalError — documented for Open MAGO Kit API/type reference. */
export class RpcInternalError extends Schema.TaggedError<RpcInternalError>()(
  "RpcInternalError",
  {
    type: Schema.Literals(["rpc.internal", "rpc.invalid_output"]),
    message: Schema.String,
    data: Schema.optional(Schema.Unknown),
  },
  { httpApiStatus: 500 },
) {}

/** UnauthorizedError — documented for Open MAGO Kit API/type reference. */
export class UnauthorizedError extends Schema.TaggedError<UnauthorizedError>()(
  "UnauthorizedError",
  { message: Schema.String },
  { httpApiStatus: 401 },
) {}

/** ConflictError — documented for Open MAGO Kit API/type reference. */
export class ConflictError extends Schema.TaggedError<ConflictError>()(
  "ConflictError",
  {
    message: Schema.String,
    resource: Schema.optional(Schema.String),
  },
  { httpApiStatus: 409 },
) {}

/** SessionBusyError — documented for Open MAGO Kit API/type reference. */
export class SessionBusyError extends Schema.TaggedError<SessionBusyError>()(
  "SessionBusyError",
  {
    sessionID: Schema.String,
    message: Schema.String,
  },
  { httpApiStatus: 409 },
) {}

/** ServiceUnavailableError — documented for Open MAGO Kit API/type reference. */
export class ServiceUnavailableError extends Schema.TaggedError<ServiceUnavailableError>()(
  "ServiceUnavailableError",
  {
    message: Schema.String,
    service: Schema.optional(Schema.String),
  },
  { httpApiStatus: 503 },
) {}

/** UnknownError — documented for Open MAGO Kit API/type reference. */
export class UnknownError extends Schema.TaggedError<UnknownError>()(
  "UnknownError",
  {
    message: Schema.String,
    ref: Schema.optional(Schema.String),
  },
  { httpApiStatus: 500 },
) {}

/** ProviderNotFoundError — documented for Open MAGO Kit API/type reference. */
export class ProviderNotFoundError extends Schema.TaggedError<ProviderNotFoundError>()(
  "ProviderNotFoundError",
  {
    providerID: Schema.String,
    message: Schema.String,
  },
  { httpApiStatus: 404 },
) {}

/** IntegrationNotFoundError — documented for Open MAGO Kit API/type reference. */
export class IntegrationNotFoundError extends Schema.TaggedError<IntegrationNotFoundError>()(
  "IntegrationNotFoundError",
  {
    integrationID: Schema.String,
    message: Schema.String,
  },
  { httpApiStatus: 404 },
) {}

/** IntegrationAttemptNotFoundError — documented for Open MAGO Kit API/type reference. */
export class IntegrationAttemptNotFoundError extends Schema.TaggedError<IntegrationAttemptNotFoundError>()(
  "IntegrationAttemptNotFoundError",
  {
    integrationID: Schema.String,
    attemptID: Schema.String,
    message: Schema.String,
  },
  { httpApiStatus: 404 },
) {}

/** IntegrationMethodNotFoundError — documented for Open MAGO Kit API/type reference. */
export class IntegrationMethodNotFoundError extends Schema.TaggedError<IntegrationMethodNotFoundError>()(
  "IntegrationMethodNotFoundError",
  {
    integrationID: Schema.String,
    methodID: Schema.String,
    message: Schema.String,
  },
  { httpApiStatus: 404 },
) {}

/** ProjectNotFoundError — documented for Open MAGO Kit API/type reference. */
export class ProjectNotFoundError extends Schema.TaggedError<ProjectNotFoundError>()(
  "ProjectNotFoundError",
  {
    projectID: Schema.String,
    message: Schema.String,
  },
  { httpApiStatus: 404 },
) {}

/** FileNotFoundError — documented for Open MAGO Kit API/type reference. */
export class FileNotFoundError extends Schema.TaggedError<FileNotFoundError>()(
  "FileNotFoundError",
  {
    path: Schema.String,
    message: Schema.String,
  },
  { httpApiStatus: 404 },
) {}

/** PluginNotFoundError — documented for Open MAGO Kit API/type reference. */
export class PluginNotFoundError extends Schema.TaggedError<PluginNotFoundError>()(
  "PluginNotFoundError",
  {
    pluginID: Schema.String,
    message: Schema.String,
  },
  { httpApiStatus: 404 },
) {}
/** AgentNotFoundError — documented for Open MAGO Kit API/type reference. */
export class AgentNotFoundError extends Schema.TaggedError<AgentNotFoundError>()(
  "AgentNotFoundError",
  {
    agentID: Schema.String,
    message: Schema.String,
  },
  { httpApiStatus: 404 },
) {}

/** SessionNotFoundError — documented for Open MAGO Kit API/type reference. */
export class SessionNotFoundError extends Schema.TaggedError<SessionNotFoundError>()(
  "SessionNotFoundError",
  {
    sessionID: Schema.String,
    message: Schema.String,
  },
  { httpApiStatus: 404 },
) {}

/** MessageNotFoundError — documented for Open MAGO Kit API/type reference. */
export class MessageNotFoundError extends Schema.TaggedError<MessageNotFoundError>()(
  "MessageNotFoundError",
  {
    sessionID: Schema.String,
    messageID: Schema.String,
    message: Schema.String,
  },
  { httpApiStatus: 404 },
) {}

/** SkillNotFoundError — documented for Open MAGO Kit API/type reference. */
export class SkillNotFoundError extends Schema.TaggedError<SkillNotFoundError>()(
  "SkillNotFoundError",
  {
    skill: Skill.ID,
    message: Schema.String,
  },
  { httpApiStatus: 404 },
) {}

/** SkillLoadError — documented for Open MAGO Kit API/type reference. */
export class SkillLoadError extends Schema.TaggedError<SkillLoadError>()(
  "SkillLoadError",
  {
    skill: Skill.ID,
    message: Schema.String,
  },
  { httpApiStatus: 502 },
) {}

/** McpServerNotFoundError — documented for Open MAGO Kit API/type reference. */
export class McpServerNotFoundError extends Schema.TaggedError<McpServerNotFoundError>()(
  "McpServerNotFoundError",
  {
    server: Schema.String,
    message: Schema.String,
  },
  { httpApiStatus: 404 },
) {}

/** CommandNotFoundError — documented for Open MAGO Kit API/type reference. */
export class CommandNotFoundError extends Schema.TaggedError<CommandNotFoundError>()(
  "CommandNotFoundError",
  {
    command: Schema.String,
    message: Schema.String,
  },
  { httpApiStatus: 404 },
) {}

/** CommandExecutionError — documented for Open MAGO Kit API/type reference. */
export class CommandExecutionError extends Schema.TaggedError<CommandExecutionError>()(
  "CommandExecutionError",
  {
    command: Schema.String,
    message: Schema.String,
  },
  { httpApiStatus: 500 },
) {}

/** InvalidCursorError — documented for Open MAGO Kit API/type reference. */
export class InvalidCursorError extends Schema.TaggedError<InvalidCursorError>()(
  "InvalidCursorError",
  { message: Schema.String },
  { httpApiStatus: 400 },
) {}

/** PermissionNotFoundError — documented for Open MAGO Kit API/type reference. */
export class PermissionNotFoundError extends Schema.TaggedError<PermissionNotFoundError>()(
  "PermissionNotFoundError",
  {
    requestID: Schema.String,
    message: Schema.String,
  },
  { httpApiStatus: 404 },
) {}

/** PermissionSavedNotFoundError — documented for Open MAGO Kit API/type reference. */
export class PermissionSavedNotFoundError extends Schema.TaggedError<PermissionSavedNotFoundError>()(
  "PermissionSavedNotFoundError",
  {
    id: Schema.String,
    message: Schema.String,
  },
  { httpApiStatus: 404 },
) {}

/** FormNotFoundError — documented for Open MAGO Kit API/type reference. */
export class FormNotFoundError extends Schema.TaggedError<FormNotFoundError>()(
  "FormNotFoundError",
  {
    id: Schema.String,
    message: Schema.String,
  },
  { httpApiStatus: 404 },
) {}

/** FormAlreadySettledError — documented for Open MAGO Kit API/type reference. */
export class FormAlreadySettledError extends Schema.TaggedError<FormAlreadySettledError>()(
  "FormAlreadySettledError",
  {
    id: Schema.String,
    message: Schema.String,
  },
  { httpApiStatus: 409 },
) {}

/** FormInvalidAnswerError — documented for Open MAGO Kit API/type reference. */
export class FormInvalidAnswerError extends Schema.TaggedError<FormInvalidAnswerError>()(
  "FormInvalidAnswerError",
  {
    id: Schema.String,
    message: Schema.String,
  },
  { httpApiStatus: 400 },
) {}

/** ForbiddenError — documented for Open MAGO Kit API/type reference. */
export class ForbiddenError extends Schema.TaggedError<ForbiddenError>()(
  "ForbiddenError",
  { message: Schema.String },
  { httpApiStatus: 403 },
) {}

/** PtyNotFoundError — documented for Open MAGO Kit API/type reference. */
export class PtyNotFoundError extends Schema.TaggedError<PtyNotFoundError>()(
  "PtyNotFoundError",
  {
    ptyID: Schema.String,
    message: Schema.String,
  },
  { httpApiStatus: 404 },
) {}

/** PtyFeatureUnsupportedError — documented for Open MAGO Kit API/type reference. */
export class PtyFeatureUnsupportedError extends Schema.TaggedError<PtyFeatureUnsupportedError>()(
  "PtyFeatureUnsupportedError",
  {
    feature: Schema.String,
    message: Schema.String,
  },
  { httpApiStatus: 501 },
) {}

/** ShellNotFoundError — documented for Open MAGO Kit API/type reference. */
export class ShellNotFoundError extends Schema.TaggedError<ShellNotFoundError>()(
  "ShellNotFoundError",
  {
    id: Schema.String,
    message: Schema.String,
  },
  { httpApiStatus: 404 },
) {}

/** ModelNotFoundError — documented for Open MAGO Kit API/type reference. */
export class ModelNotFoundError extends Schema.TaggedError<ModelNotFoundError>()(
  "ModelNotFoundError",
  {
    providerID: Schema.String,
    modelID: Schema.String,
    message: Schema.String,
  },
  { httpApiStatus: 404 },
) {}

/** The model exists but cannot serve this request, such as a chat model asked for images. */
export class UnsupportedModelError extends Schema.TaggedError<UnsupportedModelError>()(
  "UnsupportedModelError",
  {
    providerID: Schema.String,
    modelID: Schema.String,
    capability: Schema.String,
    message: Schema.String,
  },
  { httpApiStatus: 422 },
) {}

/** The provider rejected or failed the request after the server sent it. */
export class ProviderRequestError extends Schema.TaggedError<ProviderRequestError>()(
  "ProviderRequestError",
  {
    providerID: Schema.String,
    reason: Schema.Literals([
      "authentication",
      "rate_limit",
      "content_filter",
      "invalid_request",
      "overloaded",
      "provider",
    ]),
    message: Schema.String,
    status: Schema.optional(Schema.Int),
    retryAfterMs: Schema.optional(Schema.Int),
  },
  { httpApiStatus: 502 },
) {}

/** AutomationNotFoundError — documented for Open MAGO Kit API/type reference. */
export class AutomationNotFoundError extends Schema.TaggedError<AutomationNotFoundError>()(
  "AutomationNotFoundError",
  {
    automationID: Schema.String,
    message: Schema.String,
  },
  { httpApiStatus: 404 },
) {}

/** VideoNotFoundError — documented for Open MAGO Kit API/type reference. */
export class VideoNotFoundError extends Schema.TaggedError<VideoNotFoundError>()(
  "VideoNotFoundError",
  {
    videoID: Schema.String,
    message: Schema.String,
  },
  { httpApiStatus: 404 },
) {}

/** BlobNotFoundError — documented for Open MAGO Kit API/type reference. */
export class BlobNotFoundError extends Schema.TaggedError<BlobNotFoundError>()(
  "BlobNotFoundError",
  {
    blobID: Schema.String,
    message: Schema.String,
  },
  { httpApiStatus: 404 },
) {}

/** ArtifactNotFoundError — documented for Open MAGO Kit API/type reference. */
export class ArtifactNotFoundError extends Schema.TaggedError<ArtifactNotFoundError>()(
  "ArtifactNotFoundError",
  {
    artifactID: Schema.String,
    message: Schema.String,
  },
  { httpApiStatus: 404 },
) {}

/** MachineNotFoundError — documented for Open MAGO Kit API/type reference. */
export class MachineNotFoundError extends Schema.TaggedError<MachineNotFoundError>()(
  "MachineNotFoundError",
  {
    machine: Schema.String,
    message: Schema.String,
  },
  { httpApiStatus: 404 },
) {}

/** PushDeviceNotFoundError — documented for Open MAGO Kit API/type reference. */
export class PushDeviceNotFoundError extends Schema.TaggedError<PushDeviceNotFoundError>()(
  "PushDeviceNotFoundError",
  {
    deviceID: Schema.String,
    message: Schema.String,
  },
  { httpApiStatus: 404 },
) {}
