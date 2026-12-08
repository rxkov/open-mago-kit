/**
 * @file packages/cli-rs/parity/scenarios/C.2/export-unsanitized.cli.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

// Without `--sanitize`, the query still says `sanitize=false`.
import { defineCli } from "../../cli/run"
import { exportRoute } from "./fixture"

export default defineCli({ args: ["session", "export", "ses_aaaaaaaa0001"], server: { routes: [exportRoute()] } })
