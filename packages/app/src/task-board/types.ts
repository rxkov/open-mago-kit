/**
 * @file packages/app/src/task-board/types.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

export type TaskStatus = "pending" | "running" | "done" | "failed" | "paused"

/** TaskPriority — documented for Open MAGO Kit API/type reference. */
export type TaskPriority = "low" | "medium" | "high" | "critical"

/** A task on the board. */
export type TaskDef = Readonly<{
  id: string
  type: "shell" | "code" | "prompt" | "admin"
  payload: unknown
  status: TaskStatus
  retries: number
  maxRetries: number
  dueAt: number | null
  expiresAt: number | null
  priority: TaskPriority
  stepCount: number
  maxSteps: number | null
}>

/** Column identifier for the board. */
export type ColumnId = "to-do" | "in-progress" | "done"

/** Column label. */
export type ColumnLabel = "To Do" | "In Progress" | "Done"

/** Board state: ordered columns, each with its tasks. */
export type BoardState = Readonly<{
  columns: Readonly<Record<ColumnId, Readonly<{
    label: ColumnLabel
    tasks: ReadonlyArray<TaskDef>
  }>>>
}>

/** Board event: what changes the state. */
export type BoardEvent =
  | { type: "add-task"; column: ColumnId; task: TaskDef }
  | { type: "move-task"; from: ColumnId; to: ColumnId; taskId: string }
  | { type: "complete-task"; column: ColumnId; taskId: string }
  | { type: "reorder"; column: ColumnId; taskIds: ReadonlyArray<string> }
  | { type: "clear" }

/** Board transition: next state and optional effects. */
export type BoardTransition = {
  state: BoardState
  effects: readonly BoardEffect[]
}

/** Board effect: side-effect to perform. */
export type BoardEffect =
  | { type: "persist"; data: unknown }
  | { type: "wake-ralph"; task: TaskDef; updatedTask?: TaskDef }
  | { type: "none" }