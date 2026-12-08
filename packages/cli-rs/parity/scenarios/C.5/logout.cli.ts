/**
 * @file packages/cli-rs/parity/scenarios/C.5/logout.cli.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { defineCli } from "../../cli/run"
import { credentialWrites, integrationRoutes, sink } from "./fixture"

// `auth logout <integration> <label>`: the label matches without regard to case.
export default defineCli({
  args: ["auth", "logout", "openai", "personal"],
  env: sink,
  server: { routes: [...integrationRoutes(), ...credentialWrites] },
})
