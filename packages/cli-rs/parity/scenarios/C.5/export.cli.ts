/**
 * @file packages/cli-rs/parity/scenarios/C.5/export.cli.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { defineCli } from "../../cli/run"
import { credentialRoute, sink } from "./fixture"

// `auth export`: every credential, as the server sent it. No warning without a terminal.
export default defineCli({
  args: ["auth", "export"],
  env: sink,
  server: { routes: [credentialRoute()] },
})
