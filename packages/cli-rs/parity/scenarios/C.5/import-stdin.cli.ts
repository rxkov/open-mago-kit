/**
 * @file packages/cli-rs/parity/scenarios/C.5/import-stdin.cli.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { defineCli } from "../../cli/run"
import { credentialRoute } from "./fixture"

// `auth import` without a file reads the export from stdin.
export default defineCli({
  args: ["auth", "import"],
  stdin: JSON.stringify([
    { id: "cred_ffffffff0006", integrationID: "acme", label: "Piped", active: false, value: { type: "key", key: "k" } },
  ]),
  server: { routes: [credentialRoute([]), { method: "POST", path: "/api/credential", json: { data: {} } }] },
})
