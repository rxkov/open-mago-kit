/**
 * @file packages/merman/src/gitgraph/render-grid.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import type { StyledText } from "@opentui/core"
import type { DiagramCanvas } from "../core/canvas.js"
import { renderDiagramGridStyledText } from "../core/render-grid.js"
import type { GitGraphStyleColors } from "./style.js"
import type { GitGraphCellStyle } from "./types.js"

/** GitGraphGrid — documented for Open MAGO Kit API/type reference. */
export type GitGraphGrid = DiagramCanvas<GitGraphCellStyle>

/** renderGitGraphGridText — documented for Open MAGO Kit API/type reference. */
export function renderGitGraphGridText(grid: GitGraphGrid): string {
  return grid.toString({ trimBottom: true })
}

/** renderGitGraphGridStyledText — documented for Open MAGO Kit API/type reference. */
export function renderGitGraphGridStyledText(grid: GitGraphGrid, colors: GitGraphStyleColors): StyledText {
  return renderDiagramGridStyledText(grid, (run) => (run.style ? colors[run.style] : undefined), undefined, {
    trimBottom: true,
  })
}
