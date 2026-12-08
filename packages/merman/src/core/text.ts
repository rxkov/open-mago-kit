/**
 * @file packages/merman/src/core/text.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import stringWidth from "string-width"
import { splitDiagramLines } from "./text-lines.js"

/** export — documented for Open MAGO Kit API/type reference. */
export { parseDiagramTextLines, splitDiagramLines } from "./text-lines.js"

/** DiagramTextBoxSize — documented for Open MAGO Kit API/type reference. */
export interface DiagramTextBoxSize {
  width: number
  height: number
  lines: string[]
}

/** diagramTextWidth — documented for Open MAGO Kit API/type reference. */
export function diagramTextWidth(value: string): number {
  return stringWidth(value)
}

/** DIAGRAM_LABEL_PADDING_X — documented for Open MAGO Kit API/type reference. */
export const DIAGRAM_LABEL_PADDING_X = 1

/** padDiagramLabelLine — documented for Open MAGO Kit API/type reference. */
export function padDiagramLabelLine(value: string): string {
  const padding = " ".repeat(DIAGRAM_LABEL_PADDING_X)
  return `${padding}${value}${padding}`
}

/** measureDiagramLabelWidth — documented for Open MAGO Kit API/type reference. */
export function measureDiagramLabelWidth(value: string, measure = diagramTextWidth): number {
  return Math.max(...splitDiagramLines(value).map((line) => measure(line) + DIAGRAM_LABEL_PADDING_X * 2))
}

const graphemeSegmenter = new Intl.Segmenter(undefined, { granularity: "grapheme" })

/** export — documented for Open MAGO Kit API/type reference. */
export function* diagramTextGraphemes(value: string): Generator<string> {
  for (const { segment } of graphemeSegmenter.segment(value)) yield segment
}

/** measureDiagramTextBox — documented for Open MAGO Kit API/type reference. */
export function measureDiagramTextBox(
  value: string,
  options: { paddingX?: number; paddingY?: number; minInnerWidth?: number } = {},
): DiagramTextBoxSize {
  const lines = splitDiagramLines(value)
  const innerWidth = Math.max(...lines.map(diagramTextWidth), options.minInnerWidth ?? 1)
  return {
    width: innerWidth + (options.paddingX ?? 0) * 2,
    height: lines.length + (options.paddingY ?? 0) * 2,
    lines,
  }
}
