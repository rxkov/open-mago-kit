/**
 * @file packages/merman/src/timeline/diagram.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { drawTimelineDiagramGrid } from "./drawing.js"
import { parseMermaidTimelineDiagram } from "./parser.js"
import { renderTimelineGridText } from "./render-grid.js"
import type { TimelineDiagramRenderOptions } from "./types.js"

/** renderTimelineDiagram — documented for Open MAGO Kit API/type reference. */
export function renderTimelineDiagram(content: string, options: TimelineDiagramRenderOptions = {}): string {
  return renderTimelineGridText(drawTimelineDiagramGrid(parseMermaidTimelineDiagram(content), options))
}
