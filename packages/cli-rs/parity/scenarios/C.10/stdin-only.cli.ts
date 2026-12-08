/**
 * @file packages/cli-rs/parity/scenarios/C.10/stdin-only.cli.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

// With no words, stdin alone is the message.
import { defineCli } from "../../cli/run"
import { server, textStep } from "./fixture"

export default defineCli({
  args: ["run"],
  stdin: "only stdin",
  server: server({ events: () => textStep("ok") }),
})
