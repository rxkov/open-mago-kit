/**
 * @file packages/cli-rs/parity/scenarios/C.6/list.cli.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { defineCli } from "../../cli/run"
import { mcpRoute } from "./fixture"

// `mcp list`: servers by name with a status icon and description.
export default defineCli({
  args: ["mcp", "list"],
  server: { routes: [mcpRoute()] },
})
