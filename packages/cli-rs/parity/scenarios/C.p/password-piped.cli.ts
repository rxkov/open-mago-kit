/**
 * @file packages/cli-rs/parity/scenarios/C.p/password-piped.cli.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { defineCli } from "../../cli/run"
import { demo } from "./demo"

export default defineCli({ args: [], command: demo("password"), stdin: "\rkey\r" })
