/**
 * @file packages/merman/src/timeline/render-grid.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import type { StyledText } from "@opentui/core"
import type { DiagramCanvas } from "../core/canvas.js"
import { renderDiagramGridStyledText } from "../core/render-grid.js"
import type { TimelineStyleColors } from "./style.js"
import type { TimelineCellStyle } from "./types.js"

/** TimelineGrid — documented for Open MAGO Kit API/type reference. */
export type TimelineGrid = DiagramCanvas<TimelineCellStyle>

/** renderTimelineGridText — documented for Open MAGO Kit API/type reference. */
export function renderTimelineGridText(grid: TimelineGrid): string {
  return grid.toString({ trimBottom: true })
}

/** renderTimelineGridStyledText — documented for Open MAGO Kit API/type reference. */
export function renderTimelineGridStyledText(grid: TimelineGrid, colors: TimelineStyleColors): StyledText {
  return renderDiagramGridStyledText(grid, (run) => (run.style ? colors[run.style] : undefined), undefined, {
    trimBottom: true,
  })
}
