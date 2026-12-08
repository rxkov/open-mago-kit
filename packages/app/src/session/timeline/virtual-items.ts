/**
 * @file packages/app/src/session/timeline/virtual-items.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

export function filterVirtualIndexes(indexes: number[], count: number) {
  return indexes.filter((index) => index >= 0 && index < count)
}
