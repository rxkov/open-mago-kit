/**
 * @file packages/cli-rs/parity/scenarios/C.4/bad-header.cli.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

// A header without `name:` fails before the request. First stderr line only (C40-handler-errors).
import { defineCli } from "../../cli/run"

export default defineCli({
  args: ["api", "get", "/api/session", "-H", ":value"],
  server: { routes: [] },
  stderrLines: 1,
})
