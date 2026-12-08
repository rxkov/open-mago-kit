/**
 * @file packages/cli/src/util/error.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

export function errorMessage(error: unknown) {
  if (error instanceof Error) return error.message
  if (typeof error === "object" && error !== null && "message" in error && typeof error.message === "string") {
    return error.message
  }
  return String(error)
}
