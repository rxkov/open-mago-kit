/**
 * @file packages/cli-rs/parity/scenarios/C.6/auth-no-tty.cli.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { defineCli } from "../../cli/run"
import { integrationRoutes } from "../C.5/fixture"
import { mcpRoute } from "./fixture"

// `mcp auth` without a name needs a terminal.
export default defineCli({
  args: ["mcp", "auth"],
  server: { routes: [mcpRoute(), ...integrationRoutes()] },
})
