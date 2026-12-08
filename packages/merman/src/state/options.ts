/**
 * @file packages/merman/src/state/options.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import type { BorderStyle } from "@opentui/core"
import type { StateDiagramArrowHeadStyle } from "./types.js"

/** DEFAULT_STATE_DIAGRAM_MIN_STATE_GAP — documented for Open MAGO Kit API/type reference. */
export const DEFAULT_STATE_DIAGRAM_MIN_STATE_GAP = 5
/** DEFAULT_STATE_BORDER_STYLE — documented for Open MAGO Kit API/type reference. */
export const DEFAULT_STATE_BORDER_STYLE = "rounded" satisfies BorderStyle
/** DEFAULT_STATE_ARROW_HEAD_STYLE — documented for Open MAGO Kit API/type reference. */
export const DEFAULT_STATE_ARROW_HEAD_STYLE = "filled" satisfies StateDiagramArrowHeadStyle

/** normalizeStateMinStateGap — documented for Open MAGO Kit API/type reference. */
export function normalizeStateMinStateGap(value: number | undefined): number {
  if (value === undefined || !Number.isFinite(value)) return DEFAULT_STATE_DIAGRAM_MIN_STATE_GAP
  return Math.max(1, Math.trunc(value))
}
