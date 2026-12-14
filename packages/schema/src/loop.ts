/**
 * @file packages/schema/src/loop.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

export * as Loop from "./loop.js"

import { Schema } from "effect"
import { Rpc } from "./rpc.js"
import { optional } from "./schema.js"

/**
 * The column a task sits in. The loop runs on top of these columns: a task starts in `todo`, moves to
 * `in-progress` while it is executed, and lands in `done` once its steps are spent.
 */
export const Column = Schema.Literals(["todo", "in-progress", "done"]).annotate({ identifier: "Loop.Column" })
/** Column — documented for Open MAGO Kit API/type reference. */
export type Column = typeof Column.Type

/** Lifecycle status of a task; `in-progress` tasks carry `running`. */
export const Status = Schema.Literals(["pending", "running", "done", "failed", "paused"]).annotate({
  identifier: "Loop.Status",
})
/** Status — documented for Open MAGO Kit API/type reference. */
export type Status = typeof Status.Type

/** Execution priority used to order the queue. */
export const Priority = Schema.Literals(["low", "medium", "high", "critical"]).annotate({
  identifier: "Loop.Priority",
})
/** Priority — documented for Open MAGO Kit API/type reference. */
export type Priority = typeof Priority.Type

/** How a task executes once the loop reaches it. */
export const TaskType = Schema.Literals(["shell", "code", "prompt", "admin"]).annotate({
  identifier: "Loop.TaskType",
})
/** TaskType — documented for Open MAGO Kit API/type reference. */
export type TaskType = typeof TaskType.Type

/** A single card on the loop board. */
export const Task = Schema.Struct({
  id: Schema.String,
  title: Schema.String,
  type: TaskType,
  column: Column,
  status: Status,
  priority: Priority,
  /** Steps executed so far. */
  stepCount: Schema.Number,
  /** Budget before the task is moved to `done`; null uses the loop's default. */
  maxSteps: Schema.NullOr(Schema.Number),
}).annotate({ identifier: "Loop.Task" })
/** Task — documented for Open MAGO Kit API/type reference. */
export type Task = typeof Task.Type

/** The whole loop board: its running state, iteration counter and cards. */
export const BoardState = Schema.Struct({
  /** Whether the loop is currently advancing tasks. */
  running: Schema.Boolean,
  /** How many loop ticks have run since the board was created. */
  iteration: Schema.Number,
  tasks: Schema.Array(Task),
}).annotate({ identifier: "Loop.BoardState" })
/** BoardState — documented for Open MAGO Kit API/type reference. */
export type BoardState = typeof BoardState.Type

/** A new, empty, stopped board. */
export const emptyBoard = (): BoardState => ({ running: false, iteration: 0, tasks: [] })

/** Input to add a card to the board's `todo` column. */
export const AddInput = Schema.Struct({
  title: Schema.String,
  type: TaskType,
  priority: Priority,
  maxSteps: optional(Schema.Number),
}).annotate({ identifier: "Loop.AddInput" })
/** AddInput — documented for Open MAGO Kit API/type reference. */
export type AddInput = typeof AddInput.Type

/** Input to move a card to another column. */
export const MoveInput = Schema.Struct({ id: Schema.String, to: Column }).annotate({ identifier: "Loop.MoveInput" })
/** MoveInput — documented for Open MAGO Kit API/type reference. */
export type MoveInput = typeof MoveInput.Type

/** Input to drop a card from the board. */
export const RemoveInput = Schema.Struct({ id: Schema.String }).annotate({ identifier: "Loop.RemoveInput" })
/** RemoveInput — documented for Open MAGO Kit API/type reference. */
export type RemoveInput = typeof RemoveInput.Type

const Board = Schema.toStandardSchemaV1(BoardState)
const None = Schema.toStandardSchemaV1(Schema.Struct({}))

/**
 * The `/loop` plugin's RPC. Clients read the board with `state`, change it with the mutation methods, and keep it
 * current from `changed`, which the plugin publishes on every write. The board is global: one loop per server.
 */
export const Definition = Rpc.define({
  id: "opencode.loop",
  methods: {
    state: { input: None, output: Board },
    add: { input: Schema.toStandardSchemaV1(AddInput), output: Board },
    move: { input: Schema.toStandardSchemaV1(MoveInput), output: Board },
    remove: { input: Schema.toStandardSchemaV1(RemoveInput), output: Board },
    start: { input: None, output: Board },
    pause: { input: None, output: Board },
    step: { input: None, output: Board },
  },
  events: {
    changed: {
      schema: Schema.toStandardSchemaV1(BoardState),
    },
  },
})
