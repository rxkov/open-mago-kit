/**
 * @file packages/util/src/observability/shared.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

// Lazy: workerd forbids generating random values in global scope, so the id
// materializes on first call (inside a handler) and stays stable afterwards.
let generated: string | undefined

/** runID — documented for Open MAGO Kit API/type reference. */
export function runID(): string {
  generated ??= crypto.randomUUID().slice(0, 8)
  return generated
}
