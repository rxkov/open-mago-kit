/**
 * @file packages/cli-rs/parity/scenarios/C.p/select-piped.cli.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { defineCli } from "../../cli/run"
import { demo } from "./demo"

export default defineCli({ args: [], command: demo("select"), stdin: "jj\r" })
