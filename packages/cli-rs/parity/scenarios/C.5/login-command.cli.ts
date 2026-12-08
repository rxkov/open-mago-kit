/**
 * @file packages/cli-rs/parity/scenarios/C.5/login-command.cli.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { defineCli } from "../../cli/run"
import { commandRoutes, integrationRoutes, sink } from "./fixture"

// `auth login` with a command method: the command completes, then the attempt is released.
export default defineCli({
  args: ["auth", "login", "zed"],
  env: sink,
  server: { routes: [...integrationRoutes(), ...commandRoutes("zed")] },
})
