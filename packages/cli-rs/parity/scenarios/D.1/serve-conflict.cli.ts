/**
 * @file packages/cli-rs/parity/scenarios/D.1/serve-conflict.cli.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

// `serve --service --stdio` fails before it starts anything ("--service and --stdio cannot be combined").
import { defineCli } from "../../cli/run"
import { env } from "./ts"

export default defineCli({ args: ["serve", "--service", "--stdio"], env })
