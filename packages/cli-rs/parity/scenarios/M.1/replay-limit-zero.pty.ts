/**
 * @file packages/cli-rs/parity/scenarios/M.1/replay-limit-zero.pty.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

// `--replay-limit 0` is rejected before anything is drawn.
import { definePty } from "../../pty/run"

export default definePty({
  args: ["mini", "--replay-limit", "0"],
  cols: 80,
  rows: 6,
  server: { routes: [] },
  steps: [{ until: { screen: "Error" }, settle: 300, checkpoint: "error" }],
  exits: true,
})
