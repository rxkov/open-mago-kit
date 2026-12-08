/**
 * @file packages/sdk/src/index.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

export * as OpenCode from "./opencode"
export * as Tool from "./tool"

/** export — documented for Open MAGO Kit API/type reference. */
export { ClientError } from "@opencode/client"
/** export — documented for Open MAGO Kit API/type reference. */
export type { OpenCodeEvent } from "@opencode/client"
export * from "./contracts"
