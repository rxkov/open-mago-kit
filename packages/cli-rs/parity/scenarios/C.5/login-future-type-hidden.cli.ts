/**
 * @file packages/cli-rs/parity/scenarios/C.5/login-future-type-hidden.cli.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { defineCli } from "../../cli/run"
import { futureRoutes, sink } from "./fixture"

// A hidden field of a type this client does not know sends its default, a selection, with the OAuth start.
export default defineCli({
  args: ["auth", "login", "future"],
  env: sink,
  server: { routes: futureRoutes({ hidden: true, custom: true, default: ["west"] }) },
})
