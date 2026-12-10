/**
 * @file packages/app/src/task-board/machine.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 *
 * Pure state machine for the task board. Models the lifecycle of tasks
 * across columns (To Do → In Progress → Done) with budget-aware step
 * tracking and retry support via the Ralph loop.
 */

import type { BoardState, BoardEvent, BoardTransition, BoardEffect } from "./types"

/** Initial board state with three columns. */
export const createInitialState = (): BoardState => ({
  columns: {
    "to-do": {
      label: "To Do",
      tasks: [],
    },
    "in-progress": {
      label: "In Progress",
      tasks: [],
    },
    done: {
      label: "Done",
      tasks: [],
    },
  },
})

/** No-op transition (state unchanged). */
function unchanged(state: BoardState): BoardTransition {
  return { state, effects: [] }
}

/** Apply a board event and return the new state. */
export function transitionBoard(
  state: BoardState,
  event: BoardEvent,
): BoardTransition {
  // --- add-task ---
  if (event.type === "add-task") {
    const { column, task } = event
    const columnTasks = state.columns[column].tasks

    // Avoid duplicate task IDs.
    if (columnTasks.some((t) => t.id === task.id)) {
      return unchanged(state)
    }

    return changed(
      {
        ...state,
        columns: {
          ...state.columns,
          [column]: {
            label: state.columns[column].label,
            tasks: [...columnTasks, task],
          },
        },
      },
      [ { type: "persist", data: { column, task } } ],
    )
  }

  // --- move-task ---
  if (event.type === "move-task") {
    const { from, to, taskId } = event

    if (from === to) {
      return unchanged(state)
    }

    const fromColumn = state.columns[from]
    const taskIndex = fromColumn.tasks.findIndex((t) => t.id === taskId)

    if (taskIndex === -1) {
      return unchanged(state)
    }

    const task = fromColumn.tasks[taskIndex]
    const newFromTasks = fromColumn.tasks.filter((_, i) => i !== taskIndex)

    // If target column, add task there; otherwise keep it in source.
    let newToTasks = state.columns[to].tasks

    if (to !== "done") {
      // Check for duplicate in target.
      if (newToTasks.some((t) => t.id === taskId)) {
        return unchanged(state)
      }

      newToTasks = [...newToTasks, task]
    }

    return changed(
      {
        ...state,
        columns: {
          ...state.columns,
          [from]: {
            label: state.columns[from].label,
            tasks: newFromTasks,
          },
          [to]: {
            label: state.columns[to].label,
            tasks: newToTasks,
          },
        },
      },
      [
        { type: "persist", data: { from, to, taskId, status: "moved" } },
        { type: "wake-ralph", task },
      ],
    )
  }

  // --- complete-task ---
  if (event.type === "complete-task") {
    const { column, taskId } = event
    const columnTasks = state.columns[column].tasks
    const taskIndex = columnTasks.findIndex((t) => t.id === taskId)

    if (taskIndex === -1) {
      return unchanged(state)
    }

    const completedTask = columnTasks[taskIndex]

    // Mark as done: update status and stepCount.
    const updatedTask = {
      ...completedTask,
      status: "done" as const,
      stepCount: completedTask.maxSteps ?? completedTask.stepCount,
    }

    const newTasks = columnTasks.filter((_, i) => i !== taskIndex)
    newTasks.push(updatedTask)

    return changed(
      {
        ...state,
        columns: {
          ...state.columns,
          [column]: {
            label: state.columns[column].label,
            tasks: newTasks,
          },
        },
      },
      [
        { type: "persist", data: { column, task: updatedTask, status: "completed" } },
        { type: "wake-ralph", task: updatedTask, updatedTask },
      ],
    )
  }

  if (event.type === "reorder") {
    const { column, taskIds } = event
    const columnTasks = state.columns[column].tasks
    const taskMap = new Map(columnTasks.map((task, index) => [task.id, index]))

    if (taskIds.length !== columnTasks.length) {
      return unchanged(state)
    }

    if (taskIds.some((id) => !taskMap.has(id))) {
      return unchanged(state)
    }

    const newTasks = taskIds
      .filter((id) => taskMap.has(id))
      .map((id) => columnTasks[taskMap.get(id)!])

    if (newTasks.length !== columnTasks.length) {
      return unchanged(state)
    }

    return changed(
      {
        ...state,
        columns: {
          ...state.columns,
          [column]: {
            label: state.columns[column].label,
            tasks: newTasks,
          },
        },
      },
      [{ type: "persist", data: { column, taskIds, status: "reordered" } }],
    )
  }

  // --- clear ---
  if (event.type === "clear") {
    return changed(createInitialState(), [])
  }

  return unchanged(state)
}

/** Change helper: produce a new state with effects. */
function changed(
  state: BoardState,
  effects: readonly BoardEffect[],
): BoardTransition {
  return { state, effects }
}