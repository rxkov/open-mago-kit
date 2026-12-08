/**
 * @file packages/merman/src/flowchart/options.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import type { BorderStyle } from "@opentui/core"
import type { FlowchartDirection } from "./types.js"

/** FlowchartDiagramRenderOptions — documented for Open MAGO Kit API/type reference. */
export interface FlowchartDiagramRenderOptions {
  compact?: boolean
  direction?: FlowchartDirection
  borderStyle?: BorderStyle
  minNodeGap?: number
  minRankGap?: number
  /** Target rendered width. Oversized horizontal layouts fold vertically and broad vertical ranks wrap. */
  layoutMaxWidth?: number
}
