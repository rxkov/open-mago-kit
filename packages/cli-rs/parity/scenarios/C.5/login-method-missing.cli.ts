/**
 * @file packages/cli-rs/parity/scenarios/C.5/login-method-missing.cli.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { defineCli } from "../../cli/run"
import { integrationRoutes, sink } from "./fixture"

// `auth login --method` with an unknown method lists the available ones.
export default defineCli({
  args: ["auth", "login", "openai", "--method", "nope"],
  env: sink,
  server: { routes: [...integrationRoutes()] },
})
