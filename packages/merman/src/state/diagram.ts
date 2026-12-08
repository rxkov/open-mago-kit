/**
 * @file packages/merman/src/state/diagram.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { drawStateDiagramGrid } from "./drawing.js"
import { parseMermaidStateDiagram } from "./parser.js"
import { renderStateGridText } from "./render-grid.js"
import type { StateDiagramRenderOptions } from "./types.js"

/** renderStateDiagram — documented for Open MAGO Kit API/type reference. */
export function renderStateDiagram(content: string, options: StateDiagramRenderOptions = {}): string {
  return renderStateGridText(drawStateDiagramGrid(parseMermaidStateDiagram(content), options))
}
