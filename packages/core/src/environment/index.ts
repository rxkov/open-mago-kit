/**
 * @file packages/core/src/environment/index.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

export * as Environment from "./index.js"

/** Driver — documented for Open MAGO Kit API/type reference. */
export { type Driver, EnvironmentDriver } from "./driver.js"
/** export — documented for Open MAGO Kit API/type reference. */
export {
  type DirEntry,
  exists,
  Failed,
  type FileInfo,
  type Files,
  type FilesImpl,
  type FileType,
  NotFound,
  typeFollowing,
  WrongKind,
} from "./files.js"
/** export — documented for Open MAGO Kit API/type reference. */
export { execDefaults, makeFiles } from "./exec-defaults.js"
/** export — documented for Open MAGO Kit API/type reference. */
export { makeLocalDriver } from "./local.js"
/** MemoryDriver — documented for Open MAGO Kit API/type reference. */
export { makeMemoryDriver, type MemoryDriver } from "./memory.js"
/** export — documented for Open MAGO Kit API/type reference. */
export {
  CurrentWorkingDirectory,
  ID,
  type Interface,
  local,
  localID,
  make,
  node,
  type Options,
  Place,
  Service,
  unavailable,
  workspace,
  workingDirectoryResolver,
} from "./environment.js"
