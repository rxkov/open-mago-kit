/**
 * @file packages/merman/src/sequence/diagram.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { drawSequenceDiagramGrid } from "./drawing.js"
import { parseMermaidSequenceDiagram } from "./parser.js"
import { renderSequenceGridText } from "./render-grid.js"
import type { SequenceDiagramRenderOptions } from "./types.js"

/** renderSequenceDiagram — documented for Open MAGO Kit API/type reference. */
export function renderSequenceDiagram(content: string, options: SequenceDiagramRenderOptions = {}): string {
  return renderSequenceGridText(drawSequenceDiagramGrid(parseMermaidSequenceDiagram(content), options))
}
