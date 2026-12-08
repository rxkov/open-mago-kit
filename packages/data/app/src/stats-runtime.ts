/**
 * @file packages/data/app/src/stats-runtime.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { Effect } from "effect"

/** runStatsEffect — documented for Open MAGO Kit API/type reference. */
export function runStatsEffect<A, E>(effect: Effect.Effect<A, E>) {
  return Effect.runPromise(effect)
}
