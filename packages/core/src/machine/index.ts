/**
 * @file packages/core/src/machine/index.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

export * as Machine from "./index.js"

/** export — documented for Open MAGO Kit API/type reference. */
export {
  type Connection,
  ConnectionInfo,
  type Interface,
  make,
  NotSent,
  PeerFailed,
  type PeerRequest,
  ProcessLost,
  Unknown,
} from "./driver.js"
/** export — documented for Open MAGO Kit API/type reference. */
export { FileCall, FromWorker, Hello, Instance, PeerCall, PeerLink, ProcessID, Signal, ToWorker } from "./wire.js"
