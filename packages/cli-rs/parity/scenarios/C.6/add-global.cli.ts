/**
 * @file packages/cli-rs/parity/scenarios/C.6/add-global.cli.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { defineCli } from "../../cli/run"

// `mcp add --global` writes the global config, not the project's.
export default defineCli({
  args: ["mcp", "add", "remote", "--global", "--url", "https://mcp.example.test/mcp"],
  files: { "../home/.config/opencode/opencode.jsonc": "{}\n" },
  collect: ["home/.config/opencode/opencode.jsonc", "work/opencode.json"],
})
