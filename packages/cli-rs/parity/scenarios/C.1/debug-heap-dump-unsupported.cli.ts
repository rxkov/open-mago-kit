/**
 * @file packages/cli-rs/parity/scenarios/C.1/debug-heap-dump-unsupported.cli.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

// `debug heap-dump` against a server without the route (404): the update hint on stderr, exit 1.
import { defineCli } from "../../cli/run"

export default defineCli({
  args: ["debug", "heap-dump"],
  server: { routes: [] },
})
