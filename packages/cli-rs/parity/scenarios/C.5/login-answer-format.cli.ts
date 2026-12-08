/**
 * @file packages/cli-rs/parity/scenarios/C.5/login-answer-format.cli.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { defineCli } from "../../cli/run"
import { integrationRoutes, sink } from "./fixture"

// `auth login --answer` without a key.
export default defineCli({
  args: ["auth", "login", "acme", "--answer", "=1"],
  env: sink,
  server: { routes: [...integrationRoutes()] },
})
