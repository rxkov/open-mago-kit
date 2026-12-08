/**
 * @file packages/cli-rs/parity/scenarios/C.5/list-json.cli.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { defineCli } from "../../cli/run"
import { integrationRoutes, sink } from "./fixture"

// `auth list --format json`: the integrations that have connections.
export default defineCli({
  args: ["auth", "list", "--format", "json"],
  env: sink,
  server: { routes: [...integrationRoutes()] },
})
