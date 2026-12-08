/**
 * @file packages/util/src/runtime/import.bun.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { pathToFileURL } from "node:url"

/** importModule — documented for Open MAGO Kit API/type reference. */
export function importModule(specifier: string) {
  return import(specifier) as Promise<unknown>
}

/** resolveModule — documented for Open MAGO Kit API/type reference. */
export function resolveModule(specifier: string, directory: string) {
  const resolved = Bun.resolveSync(specifier, directory)
  return resolved.startsWith("node:") ? resolved : pathToFileURL(resolved).href
}
