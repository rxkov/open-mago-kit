/**
 * @file packages/cli-rs/parity/scenarios/C.0/completions-powershell.cli.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { defineCli } from "../../cli/run"
import { ownFlags } from "./own-flags"

export default defineCli({ args: ["--completions", "powershell"], masks: ownFlags })
