/**
 * @file packages/cli-rs/parity/scenarios/C.2/list-json.cli.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

// `session list -n 2 --format json`: the summary fields, a missing title left out.
import { defineCli } from "../../cli/run"
import { list, location, sessions } from "./fixture"

export default defineCli({
  args: ["session", "list", "-n", "2", "--format", "json"],
  server: { routes: [location, list(sessions)] },
})
