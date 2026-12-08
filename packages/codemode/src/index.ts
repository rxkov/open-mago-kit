/**
 * @file packages/codemode/src/index.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

export * as CodeMode from "./codemode/codemode.js"
export * as Extension from "./codemode/extension.js"
export * as Namespace from "./codemode/namespace.js"
export * as Tool from "./codemode/tool.js"
export * as OpenAPI from "./codemode/openapi/index.js"
/** export — documented for Open MAGO Kit API/type reference. */
export {
  fromBytes,
  searchSignature,
  SnapshotError,
  SuspendError,
  toBytes,
  toolExpression,
  type Outcome,
  type Program,
  type ProgramOptions,
  type RunOptions,
  type Runtime,
  type Snapshot,
  type SnapshotHeader,
  type Suspended,
  type SuspendOptions,
} from "./codemode/codemode.js"
/** export — documented for Open MAGO Kit API/type reference. */
export { ToolError, toolError } from "./codemode/tool-error.js"
