/**
 * @file packages/cli-rs/parity/scenarios/C.5/login-answer-future-type-text.cli.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { defineCli } from "../../cli/run"
import { futureRoutes, sink } from "./fixture"

// `auth login --answer` for a field of a type this client does not know, answered with JSON that is not a
// selection: rejected before any write.
export default defineCli({
  args: ["auth", "login", "future", "--answer", 'region="west"'],
  env: sink,
  server: { routes: futureRoutes({}) },
})
