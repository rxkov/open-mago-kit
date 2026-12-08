/**
 * @file packages/tui/src/util/record.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

export function isRecord(value: unknown): value is Record<string, unknown> {
  return !!value && typeof value === "object" && !Array.isArray(value)
}
