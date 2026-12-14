/**
 * @file packages/gui-plugins/src/open-mago-kit/loop/board.tsx
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { Badge } from "@opencode/ui/badge"
import { Button } from "@opencode/ui/button"
import { TextInput } from "@opencode/ui/text-input"
import type { Loop } from "@opencode/schema/loop"
import { createSignal, For, Show } from "solid-js"

/** LoopTranslate — documented for Open MAGO Kit API/type reference. */
export type LoopTranslate = (key: string, vars?: Record<string, string>) => string

/** LoopBoardProps — documented for Open MAGO Kit API/type reference. */
export type LoopBoardProps = {
  state: Loop.BoardState
  t: LoopTranslate
  onAdd: (input: Loop.AddInput) => void
  onMove: (id: string, to: Loop.Column) => void
  onRemove: (id: string) => void
  onStart: () => void
  onPause: () => void
  onStep: () => void
}

const COLUMNS: readonly Loop.Column[] = ["todo", "in-progress", "done"]

const NEXT: Record<Loop.Column, Loop.Column | undefined> = {
  todo: "in-progress",
  "in-progress": "done",
  done: undefined,
}

/** Step budget a card shows when the server will use its default. */
const DEFAULT_STEPS = 3

/**
 * The loop board: three columns the loop advances cards through, plus the controls that start, pause and step it.
 * The server owns the board and streams it over the loop RPC; this view only sends intent.
 */
export function LoopBoard(props: LoopBoardProps) {
  const [title, setTitle] = createSignal("")

  const tasks = (column: Loop.Column) => props.state.tasks.filter((task) => task.column === column)

  const add = () => {
    const value = title().trim()

    if (!value) return
    props.onAdd({ title: value, type: "prompt", priority: "medium" })
    setTitle("")
  }

  return (
    <section data-component="mk-loop">
      <header data-component="mk-loop-head">
        <h2 data-component="open-mago-kit-title">{props.t("panel.loop")}</h2>
        <p data-component="open-mago-kit-copy">{props.t("loop.description")}</p>
        <div data-component="mk-loop-controls">
          <Badge appearance="compact" variant={props.state.running ? "accent" : "neutral"}>
            {props.state.running ? props.t("loop.status.running") : props.t("loop.status.stopped")}
          </Badge>
          <span data-component="mk-loop-iteration">
            {props.t("loop.iteration", { count: String(props.state.iteration) })}
          </span>
          <Button size="small" variant="outline" disabled={props.state.running} onClick={props.onStart}>
            {props.t("loop.start")}
          </Button>
          <Button size="small" variant="outline" disabled={!props.state.running} onClick={props.onPause}>
            {props.t("loop.pause")}
          </Button>
          <Button size="small" variant="ghost-muted" onClick={props.onStep}>
            {props.t("loop.step")}
          </Button>
        </div>
        <div data-component="mk-loop-add">
          <TextInput
            type="text"
            appearance="small"
            surface="base"
            value={title()}
            placeholder={props.t("loop.add.placeholder")}
            onInput={(event) => setTitle(event.currentTarget.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter") add()
            }}
          />
          <Button size="small" variant="outline" disabled={!title().trim()} onClick={add}>
            {props.t("loop.add")}
          </Button>
        </div>
      </header>

      <div data-component="mk-loop-columns">
        <For each={COLUMNS}>
          {(column) => (
            <section data-component="mk-loop-column" data-column={column}>
              <header data-component="mk-loop-column-head">
                <span>{props.t(`loop.column.${column}`)}</span>
                <Badge appearance="compact">{String(tasks(column).length)}</Badge>
              </header>
              <Show
                when={tasks(column).length > 0}
                fallback={<p data-component="open-mago-kit-copy">{props.t("loop.empty")}</p>}
              >
                <For each={tasks(column)}>
                  {(task) => (
                    <article data-component="mk-loop-card" data-status={task.status}>
                      <div data-component="mk-loop-card-title">{task.title}</div>
                      <div data-component="mk-loop-card-meta">
                        <Badge appearance="compact">{props.t(`loop.type.${task.type}`)}</Badge>
                        <span data-priority={task.priority}>{props.t(`loop.priority.${task.priority}`)}</span>
                        <span data-component="mk-loop-steps">
                          {props.t("loop.steps", {
                            count: String(task.stepCount),
                            max: String(task.maxSteps ?? DEFAULT_STEPS),
                          })}
                        </span>
                      </div>
                      <div data-component="mk-loop-card-actions">
                        <Show when={NEXT[task.column]}>
                          {(next) => (
                            <Button
                              size="small"
                              variant="ghost-muted"
                              onClick={() => props.onMove(task.id, next())}
                            >
                              {props.t("loop.advance")}
                            </Button>
                          )}
                        </Show>
                        <Button size="small" variant="ghost-muted" onClick={() => props.onRemove(task.id)}>
                          {props.t("loop.remove")}
                        </Button>
                      </div>
                    </article>
                  )}
                </For>
              </Show>
            </section>
          )}
        </For>
      </div>
    </section>
  )
}
