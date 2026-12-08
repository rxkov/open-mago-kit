/**
 * @file packages/session-ui/src/v2/components/session-review-file-preview-v2-virtualize.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { virtualizeLineThreshold } from "../../pierre/virtualizer"

/** shouldVirtualizeReviewDiff — documented for Open MAGO Kit API/type reference. */
export function shouldVirtualizeReviewDiff(input: { additionLines: number; deletionLines: number }) {
  return Math.max(input.additionLines, input.deletionLines) > virtualizeLineThreshold
}
