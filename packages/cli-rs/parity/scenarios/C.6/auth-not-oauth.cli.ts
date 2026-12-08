/**
 * @file packages/cli-rs/parity/scenarios/C.6/auth-not-oauth.cli.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { defineCli } from "../../cli/run"
import { integrationRoutes } from "../C.5/fixture"
import { mcpRoute } from "./fixture"

// `mcp auth` of a server without OAuth.
export default defineCli({
  args: ["mcp", "auth", "filesystem"],
  server: { routes: [mcpRoute(), ...integrationRoutes()] },
})
