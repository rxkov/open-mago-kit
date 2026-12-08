/**
 * @file packages/cli-rs/parity/scenarios/C.4/http-error.cli.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

// `api get /api/missing`: the error body on stdout, `HTTP 404 Not Found` on stderr, exit 1.
import { defineCli } from "../../cli/run"

export default defineCli({
  args: ["api", "get", "/api/missing"],
  server: { routes: [] },
})
