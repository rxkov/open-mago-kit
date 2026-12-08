/**
 * @file packages/cli-rs/parity/scenarios/C.1/debug-paths-db.cli.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

// `debug paths db` with a relative `OPENCODE_DB`, which resolves against the data directory.
import { defineCli } from "../../cli/run"

export default defineCli({
  args: ["debug", "paths", "db"],
  env: { OPENCODE_DB: "../custom/./my.db" },
})
