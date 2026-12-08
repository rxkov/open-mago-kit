/**
 * @file packages/sdk/src/effect/index.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

export * as OpenCode from "./opencode"
export * as Tool from "./tool"
/** export — documented for Open MAGO Kit API/type reference. */
export { EnvironmentDriver } from "@opencode/core/environment/driver"
/** export — documented for Open MAGO Kit API/type reference. */
export { EnvironmentFiles } from "@opencode/core/environment/files"
/** export — documented for Open MAGO Kit API/type reference. */
export { Identity } from "@opencode/core/machine/identity"
/** export — documented for Open MAGO Kit API/type reference. */
export { WorkerClient } from "@opencode/core/machine/worker-client"
/** export — documented for Open MAGO Kit API/type reference. */
export { WorkspaceDriver } from "@opencode/core/workspace/driver"

/** export — documented for Open MAGO Kit API/type reference. */
export { ClientError } from "@opencode/client/effect"
/** export — documented for Open MAGO Kit API/type reference. */
export type { OpenCodeEvent } from "@opencode/client/effect"
export * from "../contracts"
