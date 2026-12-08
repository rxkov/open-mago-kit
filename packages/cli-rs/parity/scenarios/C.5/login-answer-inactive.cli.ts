/**
 * @file packages/cli-rs/parity/scenarios/C.5/login-answer-inactive.cli.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { defineCli } from "../../cli/run"
import { integrationRoutes, sink } from "./fixture"

// `auth login` stops at the first unanswered field before it reaches an inactive one.
export default defineCli({
  args: ["auth", "login", "acme", "--answer", "region=us", "--answer", "eu-only=yes"],
  env: sink,
  server: { routes: [...integrationRoutes()] },
})
