/**
 * @file packages/cli-rs/parity/scenarios/C.6/auth-unknown.cli.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { defineCli } from "../../cli/run"
import { integrationRoutes } from "../C.5/fixture"
import { mcpRoute } from "./fixture"

// `mcp auth` of an unknown server.
export default defineCli({
  args: ["mcp", "auth", "nope"],
  server: { routes: [mcpRoute(), ...integrationRoutes()] },
})
