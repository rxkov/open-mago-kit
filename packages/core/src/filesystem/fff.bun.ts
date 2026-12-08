/**
 * @file packages/core/src/filesystem/fff.bun.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { FileFinder } from "@ff-labs/fff-bun"
import { bind } from "./fff.js"

/** export — documented for Open MAGO Kit API/type reference. */
export type { Directory, DirSearch, File, Init, Mixed, MixedSearch, Picker, Result, Search } from "./fff.js"

declare global {
  const FFF_LIBC: "gnu" | "musl"
}

const adapter = bind(FileFinder)

/** available — documented for Open MAGO Kit API/type reference. */
export const available = adapter.available
/** create — documented for Open MAGO Kit API/type reference. */
export const create = adapter.create

export * as Fff from "./fff.bun.js"
