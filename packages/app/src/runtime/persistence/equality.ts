/**
 * @file packages/app/src/runtime/persistence/equality.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

export function same<T>(a: readonly T[] | undefined, b: readonly T[] | undefined) {
  if (a === b) return true

  if (!a || !b) return false

  if (a.length !== b.length) return false

  return a.every((x, i) => x === b[i])
}
