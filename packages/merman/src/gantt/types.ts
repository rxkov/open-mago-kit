/**
 * @file packages/merman/src/gantt/types.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

export type GanttTaskState = "task" | "active" | "critical" | "done" | "milestone"

/** GanttSection — documented for Open MAGO Kit API/type reference. */
export interface GanttSection {
  label: string
}

/** GanttTask — documented for Open MAGO Kit API/type reference. */
export interface GanttTask {
  label: string
  id?: string
  section?: GanttSection
  start: number
  end: number
  state: GanttTaskState
}

/** GanttEntry — documented for Open MAGO Kit API/type reference. */
export type GanttEntry = { type: "section"; section: GanttSection } | { type: "task"; task: GanttTask }

/** GanttDiagram — documented for Open MAGO Kit API/type reference. */
export interface GanttDiagram {
  title?: string
  dateFormat: string
  axisFormat: string
  tasks: GanttTask[]
  entries: GanttEntry[]
}

/** GanttDiagramRenderOptions — documented for Open MAGO Kit API/type reference. */
export interface GanttDiagramRenderOptions {
  layoutMaxWidth?: number
  style?: GanttRenderStyle
  track?: "dots" | "line"
  endpoints?: "plain" | "points"
  line?: GanttLineStyle
  labels?: GanttLabelLayout
  sections?: "compact" | "spaced"
  trackTone?: GanttTrackTone
}

/** GanttRenderStyle — documented for Open MAGO Kit API/type reference. */
export type GanttRenderStyle = "rail" | "block" | "capsule" | "points" | "track"
/** GanttLineStyle — documented for Open MAGO Kit API/type reference. */
export type GanttLineStyle = "heavy" | "thin" | "double" | "dashed"
/** GanttLabelLayout — documented for Open MAGO Kit API/type reference. */
export type GanttLabelLayout = "right" | "left" | "tree"
/** GanttTrackTone — documented for Open MAGO Kit API/type reference. */
export type GanttTrackTone = "medium" | "dim" | "faint"

/** GanttBaseCellStyle — documented for Open MAGO Kit API/type reference. */
export type GanttBaseCellStyle = "title" | "axis" | "section" | GanttTaskState
/** GanttTrackCellStyle — documented for Open MAGO Kit API/type reference. */
export type GanttTrackCellStyle = "trackMedium" | "trackDim" | "trackFaint"
/** GanttCellStyle — documented for Open MAGO Kit API/type reference. */
export type GanttCellStyle = GanttBaseCellStyle | GanttTrackCellStyle
