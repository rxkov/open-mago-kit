/**
 * @file packages/merman/src/state/render-grid.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import type { RGBA, StyledText } from "@opentui/core"
import type { DiagramCanvas } from "../core/canvas.js"
import { renderDiagramGridStyledTextByStyle } from "../core/render-grid.js"
import type { StateStyleColors } from "./style.js"
import type { StateCellStyle } from "./types.js"

/** StateGrid — documented for Open MAGO Kit API/type reference. */
export type StateGrid = DiagramCanvas<StateCellStyle>

/** renderStateGridText — documented for Open MAGO Kit API/type reference. */
export function renderStateGridText(grid: StateGrid): string {
  return grid.toString({ trimTop: true, trimBottom: true })
}

/** renderStateGridStyledText — documented for Open MAGO Kit API/type reference. */
export function renderStateGridStyledText(
  grid: StateGrid,
  colors: StateStyleColors,
  backgrounds?: Partial<Record<StateCellStyle, RGBA>>,
): StyledText {
  return renderDiagramGridStyledTextByStyle(grid, colors, backgrounds, {
    trimTop: true,
    trimBottom: true,
  })
}
