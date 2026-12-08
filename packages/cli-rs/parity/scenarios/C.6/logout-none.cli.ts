/**
 * @file packages/cli-rs/parity/scenarios/C.6/logout-none.cli.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { defineCli } from "../../cli/run"
import { mcpRoute } from "./fixture"

// `mcp logout` of a server without an integration.
export default defineCli({
  args: ["mcp", "logout", "filesystem"],
  server: { routes: [mcpRoute()] },
})
