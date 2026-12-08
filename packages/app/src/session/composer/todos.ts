/**
 * @file packages/app/src/session/composer/todos.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import type { SessionMessageInfo } from "@opencode/client/promise"
import { Option, Schema } from "effect"

/** TodoStatus — documented for Open MAGO Kit API/type reference. */
export type TodoStatus = "pending" | "in_progress" | "completed" | "cancelled"

/** Todo — documented for Open MAGO Kit API/type reference. */
export type Todo = {
  content: string
  status: TodoStatus
}

const decodeTodos = Schema.decodeUnknownOption(
  Schema.Array(
    Schema.Struct({
      content: Schema.NonEmptyString,
      status: Schema.optional(Schema.Literals(["pending", "in_progress", "completed", "cancelled"])),
    }),
  ),
)

// The experimental `todowrite` tool keeps no server state: the current list is the input of the latest completed call
// before the revert boundary.
/** sessionTodos — documented for Open MAGO Kit API/type reference. */
export function sessionTodos(messages: readonly SessionMessageInfo[], boundary?: string): Todo[] {
  const end = boundary ? messages.findIndex((message) => message.id === boundary) : -1

  const input = messages
    .slice(0, end === -1 ? messages.length : end)
    .flatMap((message) => (message.type === "assistant" ? message.content : []))
    .findLast((item) => item.type === "tool" && item.name === "todowrite" && item.state.status === "completed")

  const todos = input?.type === "tool" && input.state.status === "completed" ? input.state.input.todos : undefined

  return Option.getOrElse(decodeTodos(todos), () => []).map((item) => ({
    content: item.content,
    status: item.status ?? "pending",
  }))
}

/** The todo the agent is on: the one in progress, else the next pending one, else the last finished one. */
export function currentTodo(todos: readonly Todo[]) {
  return (
    todos.find((todo) => todo.status === "in_progress") ??
    todos.find((todo) => todo.status === "pending") ??
    todos.findLast((todo) => todo.status === "completed") ??
    todos[0]
  )
}

/** todoFinished — documented for Open MAGO Kit API/type reference. */
export const todoFinished = (todo: Todo) => todo.status === "completed" || todo.status === "cancelled"
