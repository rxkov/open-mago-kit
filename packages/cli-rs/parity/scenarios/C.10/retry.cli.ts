/**
 * @file packages/cli-rs/parity/scenarios/C.10/retry.cli.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

// A scheduled retry prints a warning line, and the retried step starts once.
import { defineCli } from "../../cli/run"
import { event, server, textStep } from "./fixture"

/** retry — documented for Open MAGO Kit API/type reference. */
export const retry = event(
  "session.retry.scheduled",
  {
    assistantMessageID: "msg_a",
    attempt: 1,
    at: 2003,
    error: { type: "provider.transport", message: "Recovered transport error" },
  },
  11,
)

export default defineCli({
  args: ["run", "hello"],
  server: server({ events: () => [textStep("ignored")[0], retry, ...textStep("Recovered.")] }),
})
