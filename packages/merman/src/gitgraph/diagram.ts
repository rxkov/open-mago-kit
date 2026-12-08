/**
 * @file packages/merman/src/gitgraph/diagram.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { drawGitGraphDiagramGrid } from "./drawing.js"
import { parseMermaidGitGraphDiagram } from "./parser.js"
import { renderGitGraphGridText } from "./render-grid.js"
import type { GitGraphDiagramRenderOptions } from "./types.js"

/** renderGitGraphDiagram — documented for Open MAGO Kit API/type reference. */
export function renderGitGraphDiagram(content: string, options: GitGraphDiagramRenderOptions = {}): string {
  return renderGitGraphGridText(drawGitGraphDiagramGrid(parseMermaidGitGraphDiagram(content), options))
}
