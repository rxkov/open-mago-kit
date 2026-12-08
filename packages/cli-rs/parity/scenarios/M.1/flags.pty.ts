/**
 * @file packages/cli-rs/parity/scenarios/M.1/flags.pty.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

// Flag errors under a terminal: `--fork` without a session to fork.
import { definePty } from "../../pty/run"

export default definePty({
  args: ["mini", "--fork"],
  cols: 80,
  rows: 6,
  server: { routes: [] },
  steps: [{ until: { screen: "Error" }, settle: 300, checkpoint: "error" }],
  exits: true,
})
