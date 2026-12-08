/**
 * @file packages/cli-rs/parity/scenarios/C.5/login-answer-unknown.cli.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { defineCli } from "../../cli/run"
import { integrationRoutes, sink } from "./fixture"

// `auth login --answer` for a field the form does not have.
export default defineCli({
  args: ["auth", "login", "acme", "--answer", "nope=1"],
  env: sink,
  server: { routes: [...integrationRoutes()] },
})
