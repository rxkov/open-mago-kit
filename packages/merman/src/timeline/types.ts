/**
 * @file packages/merman/src/timeline/types.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

export type TimelineDirection = "TD" | "LR"

/** TimelineSection — documented for Open MAGO Kit API/type reference. */
export interface TimelineSection {
  label: string
}

/** TimelinePeriod — documented for Open MAGO Kit API/type reference. */
export interface TimelinePeriod {
  period: string
  events: string[]
}

/** TimelineEntry — documented for Open MAGO Kit API/type reference. */
export type TimelineEntry = { type: "section"; section: TimelineSection } | { type: "period"; period: TimelinePeriod }

/** TimelineDiagram — documented for Open MAGO Kit API/type reference. */
export interface TimelineDiagram {
  direction: TimelineDirection
  title?: string
  sections: TimelineSection[]
  periods: TimelinePeriod[]
  entries: TimelineEntry[]
}

/** TimelineDiagramRenderOptions — documented for Open MAGO Kit API/type reference. */
export interface TimelineDiagramRenderOptions {
  /** Parsed for Mermaid compatibility. Timeline diagrams always use a vertical terminal layout. */
  direction?: TimelineDirection
}

/** TimelineBaseCellStyle — documented for Open MAGO Kit API/type reference. */
export type TimelineBaseCellStyle = "title" | "section" | "period" | "spine" | "event"
/** TimelineFadeStep — documented for Open MAGO Kit API/type reference. */
export type TimelineFadeStep = 1 | 2 | 3
/** TimelineSectionFadeStyle — documented for Open MAGO Kit API/type reference. */
export type TimelineSectionFadeStyle = `sectionFade${TimelineFadeStep}`
/** TimelinePeriodFadeStyle — documented for Open MAGO Kit API/type reference. */
export type TimelinePeriodFadeStyle = `periodFade${TimelineFadeStep}`
/** TimelineCellStyle — documented for Open MAGO Kit API/type reference. */
export type TimelineCellStyle = TimelineBaseCellStyle | TimelineSectionFadeStyle | TimelinePeriodFadeStyle
