/**
 * @file packages/cli-rs/parity/scenarios/C.5/login-key-no-tty.cli.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { defineCli } from "../../cli/run"
import { integrationRoutes, sink } from "./fixture"

// `auth login` with an API key needs a terminal for the key.
export default defineCli({
  args: ["auth", "login", "opencode-go"],
  env: sink,
  server: { routes: [...integrationRoutes()] },
})
