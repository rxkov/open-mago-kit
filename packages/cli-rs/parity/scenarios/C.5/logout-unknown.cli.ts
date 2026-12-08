/**
 * @file packages/cli-rs/parity/scenarios/C.5/logout-unknown.cli.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { defineCli } from "../../cli/run"
import { credentialWrites, integrationRoutes, sink } from "./fixture"

// `auth logout` of an unknown integration.
export default defineCli({
  args: ["auth", "logout", "nope", "x"],
  env: sink,
  server: { routes: [...integrationRoutes(), ...credentialWrites] },
})
