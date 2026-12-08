/**
 * @file packages/merman/src/state/types.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import type { BorderStyle } from "@opentui/core"

/** StateDiagramDirection — documented for Open MAGO Kit API/type reference. */
export type StateDiagramDirection = "TB" | "TD" | "BT" | "LR" | "RL"
/** StateDiagramArrowHeadStyle — documented for Open MAGO Kit API/type reference. */
export type StateDiagramArrowHeadStyle = "filled" | "line"

/** StateDiagramState — documented for Open MAGO Kit API/type reference. */
export interface StateDiagramState {
  id: string
  label: string
  kind: "state" | "start" | "end" | "choice"
  parentId?: string
}

/** StateDiagramTransition — documented for Open MAGO Kit API/type reference. */
export interface StateDiagramTransition {
  from: string
  to: string
  label: string
}

/** StateDiagramCompositeState — documented for Open MAGO Kit API/type reference. */
export interface StateDiagramCompositeState {
  id: string
  label: string
  parentId?: string
}

/** StateDiagramNote — documented for Open MAGO Kit API/type reference. */
export interface StateDiagramNote {
  target: string
  position: "left" | "right"
  lines: string[]
}

/** StateDiagram — documented for Open MAGO Kit API/type reference. */
export interface StateDiagram {
  direction: StateDiagramDirection
  states: StateDiagramState[]
  transitions: StateDiagramTransition[]
  composites: StateDiagramCompositeState[]
  notes: StateDiagramNote[]
}

/** StateDiagramRenderOptions — documented for Open MAGO Kit API/type reference. */
export interface StateDiagramRenderOptions {
  direction?: StateDiagramDirection
  borderStyle?: BorderStyle
  arrowHeadStyle?: StateDiagramArrowHeadStyle
  minStateGap?: number
  /** Target rendered width. Oversized horizontal layouts fold vertically. */
  layoutMaxWidth?: number
}

/** NoteConnectorRampStyle — documented for Open MAGO Kit API/type reference. */
export type NoteConnectorRampStyle = `noteConnectorRamp${1 | 2 | 3}`
/** StateDepartureRampStyle — documented for Open MAGO Kit API/type reference. */
export type StateDepartureRampStyle = `stateDepartureRamp${1 | 2 | 3}`
/** BaseStateCellStyle — documented for Open MAGO Kit API/type reference. */
export type BaseStateCellStyle =
  | "state"
  | "stateBorder"
  | "composite"
  | "compositeLabel"
  | "transition"
  | "label"
  | "noteBorder"
  | "noteText"
  | "noteConnector"
  | "start"
  | "end"
  | "choice"
/** StateCellStyle — documented for Open MAGO Kit API/type reference. */
export type StateCellStyle = BaseStateCellStyle | NoteConnectorRampStyle | StateDepartureRampStyle
