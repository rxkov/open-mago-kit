/**
 * @file packages/cli-rs/parity/scenarios/C.6/add-global-clean.cli.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { defineCli } from "../../cli/run"

// `mcp add --global` in a home without `~/.config/opencode`: the directory is created, as TS's
// `Global.Service` does, and the server goes into a new `opencode.json`.
export default defineCli({
  args: ["mcp", "add", "remote", "--global", "--url", "https://mcp.example.test/mcp"],
  collect: ["home/.config/opencode/opencode.json", "work/opencode.json"],
})
