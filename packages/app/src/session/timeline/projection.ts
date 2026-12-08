/**
 * @file packages/app/src/session/timeline/projection.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { createReactiveTimelineProjection } from "@opencode/session-ui/timeline/projection"

/** export — documented for Open MAGO Kit API/type reference. */
export { reuseTimelineRows } from "@opencode/session-ui/timeline/projection"

/** createTimelineProjection — documented for Open MAGO Kit API/type reference. */
export function createTimelineProjection(input: Parameters<typeof createReactiveTimelineProjection>[0]) {
  return createReactiveTimelineProjection(input)
}
