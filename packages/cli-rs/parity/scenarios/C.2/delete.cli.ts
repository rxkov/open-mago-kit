/**
 * @file packages/cli-rs/parity/scenarios/C.2/delete.cli.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

// `session delete <id>`: one DELETE, then the confirmation.
import { defineCli } from "../../cli/run"

export default defineCli({
  args: ["session", "delete", "ses_aaaaaaaa0001"],
  server: { routes: [{ method: "DELETE", path: "/api/session/:id", status: 204 }] },
})
