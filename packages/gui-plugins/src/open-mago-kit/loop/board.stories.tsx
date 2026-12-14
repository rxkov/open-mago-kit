/**
 * @file packages/gui-plugins/src/open-mago-kit/loop/board.stories.tsx
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { createStore } from "solid-js/store"
import { LoopBoard, type LoopTranslate } from "./board"
import loopStyles from "./loop.css?inline"
import type { Loop } from "@opencode/schema/loop"

const labels = {
  "panel.loop": "MAGO Loop",
  "loop.description":
    "Ralph loop over the board: cards move from To Do through In Progress to Done while the loop runs.",
  "loop.status.running": "Loop running",
  "loop.status.stopped": "Loop stopped",
  "loop.iteration": "Iteration {{count}}",
  "loop.start": "Start loop",
  "loop.pause": "Pause",
  "loop.step": "Step",
  "loop.add": "Add card",
  "loop.add.placeholder": "New task title",
  "loop.empty": "No cards here.",
  "loop.advance": "Advance",
  "loop.remove": "Remove",
  "loop.steps": "step {{count}}/{{max}}",
  "loop.column.todo": "To Do",
  "loop.column.in-progress": "In Progress",
  "loop.column.done": "Done",
  "loop.type.shell": "shell",
  "loop.type.code": "code",
  "loop.type.prompt": "prompt",
  "loop.type.admin": "admin",
  "loop.priority.low": "low",
  "loop.priority.medium": "medium",
  "loop.priority.high": "high",
  "loop.priority.critical": "critical",
} satisfies Record<string, string>

const t: LoopTranslate = (key, vars) => {
  // SAFETY: key is checked against the story labels; unknown keys fall back to the key string.
  let value = labels[key as keyof typeof labels] ?? key

  for (const [name, replacement] of Object.entries(vars ?? {})) value = value.replace(`{{${name}}}`, replacement)

  return value
}

const tasks: readonly Loop.Task[] = [
  {
    id: "task-1",
    title: "Scan target surface",
    type: "shell",
    column: "todo",
    status: "pending",
    priority: "high",
    stepCount: 0,
    maxSteps: 3,
  },
  {
    id: "task-2",
    title: "Summarize findings",
    type: "prompt",
    column: "todo",
    status: "pending",
    priority: "medium",
    stepCount: 0,
    maxSteps: 2,
  },
  {
    id: "task-3",
    title: "Patch ingress rule",
    type: "code",
    column: "in-progress",
    status: "running",
    priority: "critical",
    stepCount: 1,
    maxSteps: 3,
  },
  {
    id: "task-4",
    title: "Rotate credentials",
    type: "admin",
    column: "done",
    status: "done",
    priority: "high",
    stepCount: 3,
    maxSteps: 3,
  },
]

const running: Loop.BoardState = { running: true, iteration: 4, tasks: [...tasks] }

const stopped: Loop.BoardState = {
  running: false,
  iteration: 2,
  tasks: tasks.map((task) =>
    task.id === "task-3" ? { ...task, status: "paused" as const } : task,
  ),
}

const empty: Loop.BoardState = { running: false, iteration: 0, tasks: [] }

const noop = () => undefined

export default {
  title: "MAGO KIT/Loop",
  id: "mago-kit-loop",
  parameters: { layout: "fullscreen" },
  render: () => {
    const [state, setState] = createStore<Loop.BoardState>({ running: false, iteration: 0, tasks: [] })
    let n = 0

    const next = (): string => {
      n += 1

      return `task-${n}`
    }

    const add = (input: Loop.AddInput) => {
      setState("tasks", (list) => [
        ...list,
        {
          id: next(),
          title: input.title,
          type: input.type,
          column: "todo",
          status: "pending",
          priority: input.priority,
          stepCount: 0,
          maxSteps: input.maxSteps ?? 3,
        },
      ])
    }

    const status = (to: Loop.Column): Loop.Status => {
      if (to === "done") return "done"

      if (to === "in-progress") return "running"

      return "pending"
    }

    const move = (id: string, to: Loop.Column) => {
      const index = state.tasks.findIndex((task) => task.id === id)

      if (index < 0) return

      setState("tasks", index, (task) => ({
        ...task,
        column: to,
        status: status(to),
      }))
    }

    const remove = (id: string) => {
      setState("tasks", (list) => list.filter((task) => task.id !== id))
    }

    const start = () => setState("running", true)

    const pause = () => {
      setState("running", false)
      setState("tasks", (list) =>
        list.map((task) => (task.status === "running" ? { ...task, status: "paused" as const } : task)),
      )
    }

    const step = () => {
      const index = state.tasks.findIndex((task) => task.column !== "done")

      if (index < 0) return

      const task = state.tasks[index]

      if (!task) return

      const count = task.stepCount + 1
      const max = task.maxSteps ?? 3
      const done = count >= max

      setState("iteration", (value) => value + 1)
      setState("tasks", index, {
        ...task,
        stepCount: count,
        column: done ? "done" : "in-progress",
        status: done ? "done" : "running",
      })
    }

    return (
      <div style={{ height: "720px", padding: "16px", background: "var(--v2-background-bg-base, #0b0f14)" }}>
        <style>{loopStyles}</style>
        <LoopBoard
          t={t}
          state={state}
          onAdd={add}
          onMove={move}
          onRemove={remove}
          onStart={start}
          onPause={pause}
          onStep={step}
        />
      </div>
    )
  },
}

/** Interactive — documented for Open MAGO Kit API/type reference. */
export const Interactive = {}

/** Running — documented for Open MAGO Kit API/type reference. */
export const Running = {
  render: () => (
    <div style={{ height: "720px", padding: "16px", background: "var(--v2-background-bg-base, #0b0f14)" }}>
      <style>{loopStyles}</style>
      <LoopBoard t={t} state={running} onAdd={noop} onMove={noop} onRemove={noop} onStart={noop} onPause={noop} onStep={noop} />
    </div>
  ),
}

/** Paused — documented for Open MAGO Kit API/type reference. */
export const Paused = {
  render: () => (
    <div style={{ height: "720px", padding: "16px", background: "var(--v2-background-bg-base, #0b0f14)" }}>
      <style>{loopStyles}</style>
      <LoopBoard t={t} state={stopped} onAdd={noop} onMove={noop} onRemove={noop} onStart={noop} onPause={noop} onStep={noop} />
    </div>
  ),
}

/** Empty — documented for Open MAGO Kit API/type reference. */
export const Empty = {
  render: () => (
    <div style={{ height: "720px", padding: "16px", background: "var(--v2-background-bg-base, #0b0f14)" }}>
      <style>{loopStyles}</style>
      <LoopBoard t={t} state={empty} onAdd={noop} onMove={noop} onRemove={noop} onStart={noop} onPause={noop} onStep={noop} />
    </div>
  ),
}
