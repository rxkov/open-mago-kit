/**
 * @file packages/merman/src/gantt/diagram.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { drawGanttDiagramGrid } from "./drawing.js"
import { parseMermaidGanttDiagram } from "./parser.js"
import { renderGanttGridText } from "./render-grid.js"
import type { GanttDiagramRenderOptions } from "./types.js"

/** renderGanttDiagram — documented for Open MAGO Kit API/type reference. */
export function renderGanttDiagram(content: string, options: GanttDiagramRenderOptions = {}): string {
  return renderGanttGridText(drawGanttDiagramGrid(parseMermaidGanttDiagram(content), options))
}
