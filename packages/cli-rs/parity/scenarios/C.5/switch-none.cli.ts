/**
 * @file packages/cli-rs/parity/scenarios/C.5/switch-none.cli.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { defineCli } from "../../cli/run"
import { credentialWrites, integrationRoutes, sink } from "./fixture"

// `auth switch` for an integration without stored credentials.
export default defineCli({
  args: ["auth", "switch", "opencode-go", "x"],
  env: sink,
  server: { routes: [...integrationRoutes(), ...credentialWrites] },
})
