/**
 * @file packages/merman/src/flowchart/style.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { RGBA, type StyledText } from "@opentui/core"
import type { DiagramCanvas } from "../core/canvas.js"
import { renderDiagramGridStyledTextByStyle } from "../core/render-grid.js"
import {
  createColorRampTheme,
  DIAGRAM_FADE_STEPS,
  numberedStyleKeys,
  rgba,
  type DiagramFadeStep,
  type DiagramRgb,
} from "../core/color/style.js"

/** FlowchartBaseCellStyle — documented for Open MAGO Kit API/type reference. */
export type FlowchartBaseCellStyle =
  | "node"
  | "nodeBorder"
  | "database"
  | "databaseBorder"
  | "edge"
  | "label"
  | "group"
  | "groupLabel"
/** FlowchartNodeEdgeFadeStyle — documented for Open MAGO Kit API/type reference. */
export type FlowchartNodeEdgeFadeStyle = `nodeEdgeFade${DiagramFadeStep}`
/** FlowchartDatabaseEdgeFadeStyle — documented for Open MAGO Kit API/type reference. */
export type FlowchartDatabaseEdgeFadeStyle = `databaseEdgeFade${DiagramFadeStep}`
/** FlowchartEdgeFadeStyle — documented for Open MAGO Kit API/type reference. */
export type FlowchartEdgeFadeStyle = FlowchartNodeEdgeFadeStyle | FlowchartDatabaseEdgeFadeStyle
/** FlowchartCellStyle — documented for Open MAGO Kit API/type reference. */
export type FlowchartCellStyle = FlowchartBaseCellStyle | FlowchartEdgeFadeStyle
/** FlowchartCellMetadata — documented for Open MAGO Kit API/type reference. */
export interface FlowchartCellMetadata {
  attributes?: number
}
/** FlowchartGrid — documented for Open MAGO Kit API/type reference. */
export type FlowchartGrid = DiagramCanvas<FlowchartCellStyle, FlowchartCellMetadata>
/** FlowchartStyleColors — documented for Open MAGO Kit API/type reference. */
export type FlowchartStyleColors = Required<Record<FlowchartCellStyle, RGBA>>
/** FlowchartStyleBackgroundColors — documented for Open MAGO Kit API/type reference. */
export type FlowchartStyleBackgroundColors = Partial<Record<FlowchartCellStyle, RGBA>>
/** DEFAULT_THEME_RGB — documented for Open MAGO Kit API/type reference. */
export const DEFAULT_THEME_RGB = {
  node: [228, 239, 232],
  nodeBorder: [141, 163, 151],
  database: [228, 239, 232],
  databaseBorder: [141, 163, 151],
  edge: [134, 225, 200],
  label: [134, 225, 200],
  group: [76, 99, 89],
  groupLabel: [76, 99, 89],
} as const satisfies Record<FlowchartBaseCellStyle, DiagramRgb>

/** NODE_EDGE_FADE_STYLES — documented for Open MAGO Kit API/type reference. */
export const NODE_EDGE_FADE_STYLES = numberedStyleKeys("nodeEdgeFade", DIAGRAM_FADE_STEPS)
/** DATABASE_EDGE_FADE_STYLES — documented for Open MAGO Kit API/type reference. */
export const DATABASE_EDGE_FADE_STYLES = numberedStyleKeys("databaseEdgeFade", DIAGRAM_FADE_STEPS)

/** resolveFlowchartStyleColors — documented for Open MAGO Kit API/type reference. */
export function resolveFlowchartStyleColors(
  colors: Partial<Record<FlowchartCellStyle, RGBA | undefined>> = {},
): FlowchartStyleColors {
  const node = colors.node ?? rgba(DEFAULT_THEME_RGB.node)
  const nodeBorder = colors.nodeBorder ?? rgba(DEFAULT_THEME_RGB.nodeBorder)
  const database = colors.database ?? rgba(DEFAULT_THEME_RGB.database)
  const databaseBorder = colors.databaseBorder ?? rgba(DEFAULT_THEME_RGB.databaseBorder)
  const edge = colors.edge ?? rgba(DEFAULT_THEME_RGB.edge)
  return {
    node,
    nodeBorder,
    database,
    databaseBorder,
    edge,
    label: colors.label ?? rgba(DEFAULT_THEME_RGB.label),
    group: colors.group ?? rgba(DEFAULT_THEME_RGB.group),
    groupLabel: colors.groupLabel ?? colors.group ?? rgba(DEFAULT_THEME_RGB.groupLabel),
    ...createColorRampTheme(NODE_EDGE_FADE_STYLES, nodeBorder, edge),
    ...createColorRampTheme(DATABASE_EDGE_FADE_STYLES, databaseBorder, edge),
  }
}

/** renderGridStyledText — documented for Open MAGO Kit API/type reference. */
export function renderGridStyledText(
  grid: FlowchartGrid,
  colors: FlowchartStyleColors,
  backgrounds?: FlowchartStyleBackgroundColors,
): StyledText {
  return renderDiagramGridStyledTextByStyle(grid, colors, backgrounds, {
    key: (cell) => [cell.style, cell.attributes],
    attributes: (run) => run.cell.attributes,
    trimTop: true,
    trimBottom: true,
  })
}
