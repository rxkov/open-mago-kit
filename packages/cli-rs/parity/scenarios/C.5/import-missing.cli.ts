/**
 * @file packages/cli-rs/parity/scenarios/C.5/import-missing.cli.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { defineCli } from "../../cli/run"
import { credentialRoute, sink } from "./fixture"

// `auth import` of a missing file.
export default defineCli({
  args: ["auth", "import", "missing.json"],
  env: sink,
  server: { routes: [credentialRoute()] },
})
