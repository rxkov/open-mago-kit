/**
 * @file packages/merman/src/flowchart/types.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import type { DiagramAxis, DiagramBounds, DiagramDirection, DiagramPoint } from "../core/geometry.js"

/** FlowchartDirection — documented for Open MAGO Kit API/type reference. */
export type FlowchartDirection = "TB" | "TD" | "BT" | "LR" | "RL"
/** FlowchartNodeShape — documented for Open MAGO Kit API/type reference. */
export type FlowchartNodeShape = "box" | "rounded" | "database" | "decision" | "subroutine"
/** FlowchartEdgeStyle — documented for Open MAGO Kit API/type reference. */
export type FlowchartEdgeStyle = "thick" | "dashed"

/** FlowchartNode — documented for Open MAGO Kit API/type reference. */
export interface FlowchartNode {
  id: string
  label: string
  shape: FlowchartNodeShape
}

/** FlowchartEdge — documented for Open MAGO Kit API/type reference. */
export interface FlowchartEdge {
  from: string
  to: string
  label: string
  style?: FlowchartEdgeStyle
  arrowhead?: false
  sourceArrowhead?: true
  orderOnly?: boolean
}

/** FlowchartSubgraph — documented for Open MAGO Kit API/type reference. */
export interface FlowchartSubgraph {
  id: string
  label: string
  nodeIds: string[]
  parentId?: string
  direction?: FlowchartDirection
}

/** FlowchartDiagram — documented for Open MAGO Kit API/type reference. */
export interface FlowchartDiagram {
  direction: FlowchartDirection
  nodes: FlowchartNode[]
  edges: FlowchartEdge[]
  subgraphs?: FlowchartSubgraph[]
}

/** FlowchartNodeSize — documented for Open MAGO Kit API/type reference. */
export interface FlowchartNodeSize {
  width: number
  height: number
  lines: string[]
}

/** FlowchartNodeBounds — documented for Open MAGO Kit API/type reference. */
export interface FlowchartNodeBounds extends FlowchartNodeSize, DiagramBounds {
  id: string
}

/** FlowchartSubgraphBounds — documented for Open MAGO Kit API/type reference. */
export interface FlowchartSubgraphBounds extends DiagramBounds {
  id: string
  label: string
  labelSide: "top" | "bottom"
}

/** FlowchartEndpointBounds — documented for Open MAGO Kit API/type reference. */
export type FlowchartEndpointBounds = FlowchartNodeBounds | FlowchartSubgraphBounds

/** FlowchartPoint — documented for Open MAGO Kit API/type reference. */
export type FlowchartPoint = DiagramPoint

/** FlowchartEdgeRoute — documented for Open MAGO Kit API/type reference. */
export interface FlowchartEdgeRoute {
  edge: FlowchartEdge
  points: FlowchartPoint[]
  labelAxis?: DiagramAxis
  labelPoint?: FlowchartPoint
}

/** FlowchartEdgeDirection — documented for Open MAGO Kit API/type reference. */
export type FlowchartEdgeDirection = DiagramDirection
