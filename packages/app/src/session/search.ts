/**
 * @file packages/app/src/session/search.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

export function looksLikeSessionID(value: string) {
  return value.length > 20 && value.startsWith("ses_")
}
