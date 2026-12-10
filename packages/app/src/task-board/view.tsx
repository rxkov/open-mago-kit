/**
 * @file packages/app/src/task-board/view.tsx
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 *
 * Task board UI: kanban-style columns (To Do, In Progress, Done) with
 * tasks that support budget-aware step tracking and retry via the Ralph
 * loop. Uses SolidJS primitives for rendering.
 */

import { createSignal, createEffect } from "solid-js"
import type { BoardState, BoardEffect, BoardEvent, ColumnId } from "./types"
import { transitionBoard } from "./machine"

/** Render the task board into a container element. */
export function useTaskBoard(
  initialState: BoardState,
  onEffect: (effect: BoardEffect) => void,
): [() => BoardState, (event: BoardEvent) => void] {
  const [state, setState] = createSignal<BoardState>(initialState)

  createEffect(() => {
    onEffect({
      type: "persist",
      data: state(),
    })
  })

  const handleEvent = (event: BoardEvent) => {
    const transition = transitionBoard(state(), event)
    setState(transition.state)
    transition.effects.forEach(onEffect)
  }

  return [state, handleEvent]
}

/** Full board render. */
export function renderBoardToContainer(
  initialState: BoardState,
  onEffect: (effect: BoardEffect) => void,
  container: HTMLElement,
): () => void {
  const [boardState] = useTaskBoard(initialState, onEffect)
  const columns: ColumnId[] = ["to-do", "in-progress", "done"]

  columns.forEach((colId) => {
    const col = boardState().columns[colId]
    const columnElement = document.createElement("div")
    columnElement.className = "column"
    columnElement.dataset.column = colId
    columnElement.innerHTML = `
      <div class="column-header">
        <span class="column-title">${col.label}</span>
      </div>
      <div class="task-list">
        ${col.tasks.map((task) => `
          <div class="task-card ${task.status}" title="${task.type}: step ${task.stepCount}/${task.maxSteps ?? "∞"}">
            <div class="task-type">${task.type}</div>
            <div class="task-due">due: ${task.dueAt !== null ? new Date(task.dueAt).toLocaleString() : "ASAP"}</div>
            <div class="task-steps">Steps: ${task.stepCount}${task.maxSteps !== null ? `/${task.maxSteps}` : ""}</div>
          </div>
        `).join("")}
        ${col.tasks.length === 0 ? '<div class="empty-state">No tasks</div>' : ""}
      </div>
    `
    container.appendChild(columnElement)
  })

  return () => {
    container.innerHTML = ""
  }
}