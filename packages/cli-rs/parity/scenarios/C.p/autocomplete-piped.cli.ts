/**
 * @file packages/cli-rs/parity/scenarios/C.p/autocomplete-piped.cli.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { defineCli } from "../../cli/run"
import { demo } from "./demo"

export default defineCli({ args: [], command: demo("autocomplete"), stdin: "item 2\x1b[B\r" })
