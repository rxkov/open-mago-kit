/**
 * @file packages/merman/src/gantt/render-grid.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import type { StyledText } from "@opentui/core"
import type { DiagramCanvas } from "../core/canvas.js"
import { renderDiagramGridStyledText } from "../core/render-grid.js"
import type { GanttStyleColors } from "./style.js"
import type { GanttCellStyle } from "./types.js"

/** GanttGrid — documented for Open MAGO Kit API/type reference. */
export type GanttGrid = DiagramCanvas<GanttCellStyle>

/** renderGanttGridText — documented for Open MAGO Kit API/type reference. */
export function renderGanttGridText(grid: GanttGrid): string {
  return grid.toString({ trimBottom: true })
}

/** renderGanttGridStyledText — documented for Open MAGO Kit API/type reference. */
export function renderGanttGridStyledText(grid: GanttGrid, colors: GanttStyleColors): StyledText {
  return renderDiagramGridStyledText(grid, (run) => (run.style ? colors[run.style] : undefined), undefined, {
    trimBottom: true,
  })
}
