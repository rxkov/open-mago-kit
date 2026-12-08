/**
 * @file packages/cli-rs/parity/scenarios/C.2/delete-missing.cli.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

// Deleting an unknown session: the declared error's message, exit 1.
import { defineCli } from "../../cli/run"

export default defineCli({
  args: ["session", "delete", "ses_zzzzzzzz9999"],
  server: {
    routes: [
      {
        method: "DELETE",
        path: "/api/session/:id",
        status: 404,
        json: { _tag: "SessionNotFoundError", message: "Session not found: ses_zzzzzzzz9999" },
      },
    ],
  },
})
