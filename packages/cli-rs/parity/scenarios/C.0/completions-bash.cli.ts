/**
 * @file packages/cli-rs/parity/scenarios/C.0/completions-bash.cli.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { defineCli } from "../../cli/run"
import { ownFlags } from "./own-flags"

export default defineCli({ args: ["--completions", "bash"], masks: ownFlags })
