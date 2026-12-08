/**
 * @file packages/cli/src/mago-kit/publish.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { EOL } from "node:os"
import { Effect, Schema } from "effect"
import {
  createSidecarToolPanePublishClient,
  validateToolPaneEvent,
  type ToolPaneEventInput,
} from "@open-mago-kit/mago-kit/tool-pane"
import { Commands } from "../commands/commands"
import { Runtime } from "../framework/runtime"
import { formatToolPanePublish } from "./format"
import { readInput, reportError } from "./shared"

const EventsInput = Schema.Struct({
  events: Schema.Array(Schema.Unknown),
})

export default Runtime.handler(
  Commands.commands["mago-kit"].commands.publish,
  Effect.fn("cli.mago-kit.publish")(
    function* (input) {
      const text = yield* readInput(input.file, "tool pane events")
      const data = yield* Schema.decodeUnknownEffect(Schema.fromJsonString(EventsInput))(text)
      const events = yield* Effect.try({
        try: () =>
          data.events.map((event) => {
            if (!isToolPaneEventInput(event)) throw new Error("tool pane event must be an object")
            return validateToolPaneEvent(event)
          }),
        catch: (error) => error,
      })
      const result = yield* Effect.tryPromise({
        try: (signal) => createSidecarToolPanePublishClient().publish(events, signal),
        catch: (error) => error,
      })
      process.stdout.write(`stored: ${result.stored}` + EOL + formatToolPanePublish(events) + EOL)
    },
    Effect.catch(reportError),
  ),
)

function isToolPaneEventInput(value: unknown): value is ToolPaneEventInput {
  return Object(value) === value && !Array.isArray(value)
}
