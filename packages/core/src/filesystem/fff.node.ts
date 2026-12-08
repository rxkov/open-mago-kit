/**
 * @file packages/core/src/filesystem/fff.node.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { bind } from "./fff.js"

/** export — documented for Open MAGO Kit API/type reference. */
export type { Directory, DirSearch, File, Init, Mixed, MixedSearch, Picker, Result, Search } from "./fff.js"

const { FileFinder } = await import("@ff-labs/fff-node").catch(() => ({ FileFinder: undefined }))

const adapter = bind(FileFinder, "fff unavailable on node runtime")

/** available — documented for Open MAGO Kit API/type reference. */
export const available = adapter.available
/** create — documented for Open MAGO Kit API/type reference. */
export const create = adapter.create

export * as Fff from "./fff.node.js"
