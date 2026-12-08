/**
 * @file packages/merman/src/flowchart/render.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { drawFlowchartDiagramGrid } from "./drawing.js"
import type { FlowchartDiagramRenderOptions } from "./options.js"
import { parseMermaidFlowchartDiagram } from "./parser.js"

/** renderFlowchartDiagram — documented for Open MAGO Kit API/type reference. */
export function renderFlowchartDiagram(content: string, options: FlowchartDiagramRenderOptions = {}): string {
  return drawFlowchartDiagramGrid(parseMermaidFlowchartDiagram(content), options).toString({
    trimTop: true,
    trimBottom: true,
  })
}
