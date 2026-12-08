/**
 * @file packages/core/src/util/canonical-json.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import type { Schema } from "effect"

/** canonicalJson — documented for Open MAGO Kit API/type reference. */
export function canonicalJson(value: Schema.Json): string {
  if (Array.isArray(value)) return `[${value.map(canonicalJson).join(",")}]`
  if (value !== null && typeof value === "object")
    return `{${Object.entries(value)
      .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))
      .map(([key, entry]) => `${JSON.stringify(key)}:${canonicalJson(entry)}`)
      .join(",")}}`
  return JSON.stringify(value)
}
