/**
 * @file packages/cli/src/mago-kit/replay.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { EOL } from "node:os"
import { Effect, Schema } from "effect"
import {
  createToolPaneReplayClient,
  type ToolPaneReplayInput,
} from "@open-mago-kit/mago-kit/tool-pane/replay"
import { createSidecarToolPaneReplayGate } from "@open-mago-kit/mago-kit/tool-pane/sidecar-replay-gate"
import { Commands } from "../commands/commands"
import { Runtime } from "../framework/runtime"
import { formatReplayDecision } from "./format"
import { readInput, reportError } from "./shared"

export default Runtime.handler(
  Commands.commands["mago-kit"].commands.replay,
  Effect.fn("cli.mago-kit.replay")(
    function* (input) {
      const text = yield* readInput(input.file, "tool pane replay request")
      const value = yield* Schema.decodeUnknownEffect(Schema.fromJsonString(Schema.Unknown))(text)
      if (!isReplayInput(value)) return yield* Effect.fail(new Error("tool pane replay request must be an object"))
      const decision = yield* Effect.tryPromise(() => createToolPaneReplayClient(createSidecarToolPaneReplayGate()).replay(value))
      process.stdout.write(formatReplayDecision(decision) + EOL)
    },
    Effect.catch(reportError),
  ),
)

function isReplayInput(value: unknown): value is ToolPaneReplayInput {
  return Object(value) === value && !Array.isArray(value)
}
