/**
 * @file packages/core/src/plugin/loop.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

export * as LoopPlugin from "./loop.js"

import { define } from "@opencode/plugin/effect/plugin"
import { Loop } from "@opencode/schema/loop"
import { Effect, Option, Ref, Schema } from "effect"

/** Storage key of the single board the loop drives. */
const KEY = "board"

/** How often the running loop advances one task. */
const TICK = "2 seconds"

/** Steps a task takes when it carries no explicit budget. */
const DEFAULT_STEPS = 3

const decodeBoard = Schema.decodeUnknownOption(Loop.BoardState)

const addTask = (board: Loop.BoardState, input: Loop.AddInput): Loop.BoardState => ({
  ...board,
  tasks: [
    ...board.tasks,
    {
      id: `loop_${crypto.randomUUID().replaceAll("-", "").slice(0, 12)}`,
      title: input.title,
      type: input.type,
      column: "todo",
      status: "pending",
      priority: input.priority,
      stepCount: 0,
      maxSteps: input.maxSteps ?? null,
    },
  ],
})

const moveTask = (board: Loop.BoardState, id: string, to: Loop.Column): Loop.BoardState => {
  const status: Loop.Status = to === "in-progress" ? "running" : to === "done" ? "done" : "pending"

  return {
    ...board,
    tasks: board.tasks.map((task) => (task.id === id ? { ...task, column: to, status } : task)),
  }
}

const removeTask = (board: Loop.BoardState, id: string): Loop.BoardState => ({
  ...board,
  tasks: board.tasks.filter((task) => task.id !== id),
})

/**
 * One loop tick: advance the running task, else pull the first `todo` card into `in-progress`. A task is done once
 * its steps reach its budget. Returns the board unchanged when nothing can advance.
 */
const advance = (board: Loop.BoardState): Loop.BoardState => {
  const running = board.tasks.findIndex((task) => task.status === "running")

  if (running !== -1) {
    const task = board.tasks[running]
    if (!task) return board
    const budget = task.maxSteps ?? DEFAULT_STEPS

    if (task.stepCount >= budget) {
      return {
        ...board,
        iteration: board.iteration + 1,
        tasks: board.tasks.map((item, index) =>
          index === running ? { ...item, column: "done", status: "done" } : item,
        ),
      }
    }

    return {
      ...board,
      iteration: board.iteration + 1,
      tasks: board.tasks.map((item, index) =>
        index === running ? { ...item, stepCount: item.stepCount + 1 } : item,
      ),
    }
  }

  const todo = board.tasks.findIndex((task) => task.column === "todo")
  const task = board.tasks[todo]

  if (!task) return board

  return {
    ...board,
    iteration: board.iteration + 1,
    tasks: board.tasks.map((item, index) =>
      index === todo ? { ...item, column: "in-progress", status: "running", stepCount: 1 } : item,
    ),
  }
}

/** Plugin — documented for Open MAGO Kit API/type reference. */
export const Plugin = define({
  id: "opencode.loop",
  effect: Effect.fn(function* (ctx) {
    const saved = yield* ctx.storage.get(KEY).pipe(Effect.orElseSucceed(() => undefined))
    const initial = Option.getOrUndefined(decodeBoard(saved)) ?? Loop.emptyBoard()
    const state = yield* Ref.make(initial)

    const publish: (board: Loop.BoardState) => Effect.Effect<Loop.BoardState> = (board) =>
      Effect.gen(function* () {
        yield* ctx.storage
          .set(KEY, board)
          .pipe(Effect.catchCause((cause) => Effect.logWarning("loop board write failed", { cause })))
        yield* rpc.events
          .emit("changed", board)
          .pipe(Effect.catchCause((cause) => Effect.logWarning("loop change publish failed", { cause })))
        return board
      })

    const mutate: (fn: (board: Loop.BoardState) => Loop.BoardState) => Effect.Effect<Loop.BoardState> = (fn) =>
      Effect.gen(function* () {
        const result = yield* Ref.modify(
          state,
          (current): readonly [{ value: Loop.BoardState; changed: boolean }, Loop.BoardState] => {
            const value = fn(current)

            return [{ value, changed: value !== current }, value]
          },
        )

        if (!result.changed) return result.value

        return yield* publish(result.value)
      })

    const rpc = yield* ctx.rpc
      .register(Loop.Definition, {
        state: () => Ref.get(state),
        add: (input) => mutate((board) => addTask(board, input)),
        move: (input) => mutate((board) => moveTask(board, input.id, input.to)),
        remove: (input) => mutate((board) => removeTask(board, input.id)),
        start: () => mutate((board) => ({ ...board, running: true })),
        pause: () => mutate((board) => ({ ...board, running: false })),
        step: () => mutate(advance),
      })
      .pipe(Effect.orDie)

    const tick = Effect.gen(function* () {
      while (true) {
        yield* Effect.sleep(TICK)
        const board = yield* Ref.get(state)
        if (!board.running) continue
        yield* mutate(advance)
      }
    })

    yield* tick.pipe(Effect.forkScoped)
  }),
})
