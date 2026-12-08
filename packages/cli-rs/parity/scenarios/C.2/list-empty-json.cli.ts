/**
 * @file packages/cli-rs/parity/scenarios/C.2/list-empty-json.cli.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

// `session list --format json` with no sessions prints `[]`.
import { defineCli } from "../../cli/run"
import { list, location } from "./fixture"

export default defineCli({ args: ["session", "list", "--format", "json"], server: { routes: [location, list([])] } })
