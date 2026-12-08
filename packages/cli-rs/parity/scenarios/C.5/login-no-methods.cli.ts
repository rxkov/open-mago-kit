/**
 * @file packages/cli-rs/parity/scenarios/C.5/login-no-methods.cli.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { defineCli } from "../../cli/run"
import { integrationRoutes, integrations, sink } from "./fixture"

// `auth login` of an integration that only reads environment variables.
export default defineCli({
  args: ["auth", "login", "anthropic-env"],
  env: sink,
  server: {
    routes: [
      ...integrationRoutes([
        ...integrations,
        { id: "anthropic-env", name: "Env only", methods: [{ type: "env", names: ["X"] }], connections: [] },
      ]),
    ],
  },
})
