/**
 * @file packages/cli-rs/parity/scenarios/C.5/login-picker-narrow.pty.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

// The integration picker on a small terminal: compact headings, the short footer, a search without
// matches, Enter asking again, then Escape.
import { definePty } from "../../pty/run"
import { integrationRoutes, sink } from "./fixture"
import { enter, escape, first, press } from "./keys"

export default definePty({
  args: ["auth", "login"],
  cols: 45,
  rows: 17,
  env: sink,
  server: { routes: [...integrationRoutes()] },
  steps: [
    first("Select integration", "picker"),
    press("zzz", "empty", "No integrations found"),
    // The error line shows only with matches; the title turns to the error symbol.
    press(enter, "error", "▲  Select integration"),
    press(escape, "cancelled", "Cancelled"),
  ],
  osc: [],
  exits: true,
  requests: true,
})
