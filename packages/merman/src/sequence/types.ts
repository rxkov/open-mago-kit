/**
 * @file packages/merman/src/sequence/types.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import type { BorderStyle } from "@opentui/core"

/** SequenceParticipant — documented for Open MAGO Kit API/type reference. */
export interface SequenceParticipant {
  id: string
  label: string
}

/** SequenceParticipantGroup — documented for Open MAGO Kit API/type reference. */
export interface SequenceParticipantGroup {
  label: string
  participantIds: string[]
}

/** SequenceMessage — documented for Open MAGO Kit API/type reference. */
export interface SequenceMessage {
  from: string
  to: string
  label: string
  style: "solid" | "dashed"
  head?: SequenceArrowHead
  number?: number
  activate?: string
  deactivate?: string
}

/** SequenceArrowHead — documented for Open MAGO Kit API/type reference. */
export type SequenceArrowHead = "open" | "cross" | "async"

/** SequenceNote — documented for Open MAGO Kit API/type reference. */
export interface SequenceNote {
  over: string[]
  label: string
  position?: "over" | "left" | "right"
}

/** SequenceActivation — documented for Open MAGO Kit API/type reference. */
export interface SequenceActivation {
  participant: string
  active: boolean
}

/** SequenceFragment — documented for Open MAGO Kit API/type reference. */
export interface SequenceFragment {
  kind: "alt" | "else" | "loop" | "end"
  label: string
}

/** SequenceStep — documented for Open MAGO Kit API/type reference. */
export type SequenceStep =
  | { type: "message"; message: SequenceMessage }
  | { type: "note"; note: SequenceNote }
  | { type: "activation"; activation: SequenceActivation }
  | { type: "fragment"; fragment: SequenceFragment }

/** SequenceDiagram — documented for Open MAGO Kit API/type reference. */
export interface SequenceDiagram {
  participants: SequenceParticipant[]
  messages: SequenceMessage[]
  steps: SequenceStep[]
  groups: SequenceParticipantGroup[]
}

/** SequenceDiagramRenderOptions — documented for Open MAGO Kit API/type reference. */
export interface SequenceDiagramRenderOptions {
  compact?: boolean
  minParticipantGap?: number
  fragmentBorderStyle?: BorderStyle
}

/** MessageStyle — documented for Open MAGO Kit API/type reference. */
export type MessageStyle = "request" | "response"
/** FadeStyle — documented for Open MAGO Kit API/type reference. */
export type FadeStyle = `${MessageStyle}Fade${1 | 2 | 3 | 4 | 5}`
/** LifelineRampStyle — documented for Open MAGO Kit API/type reference. */
export type LifelineRampStyle = `lifelineRamp${1 | 2 | 3}`
/** SequenceCellStyle — documented for Open MAGO Kit API/type reference. */
export type SequenceCellStyle =
  | "participant"
  | "lifeline"
  | "group"
  | MessageStyle
  | FadeStyle
  | LifelineRampStyle
  | "fragment"
  | "fragmentLabel"
  | "note"
  | "noteBadge"
