/**
 * @file packages/cli-rs/parity/scenarios/M.1/no-tty.cli.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

// `mini` with stdout on a pipe fails before it connects.
import { defineCli } from "../../cli/run"

export default defineCli({
  args: ["mini"],
  server: { routes: [] },
})
