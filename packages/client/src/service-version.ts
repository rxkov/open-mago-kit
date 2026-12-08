/**
 * @file packages/client/src/service-version.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import type { DiscoverOptions } from "./service.js"

/** matchesVersion — documented for Open MAGO Kit API/type reference. */
export function matchesVersion(version: string | undefined, options: DiscoverOptions) {
  if (options.version === undefined) return true
  if (version === undefined) return false
  if (typeof options.version === "function") return options.version(version)
  return version === options.version
}
