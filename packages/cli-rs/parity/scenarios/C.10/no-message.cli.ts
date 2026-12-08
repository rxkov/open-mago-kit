/**
 * @file packages/cli-rs/parity/scenarios/C.10/no-message.cli.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

// Only white space, a BOM included, and empty stdin: an error, exit 1, nothing created.
import { defineCli } from "../../cli/run"
import { server } from "./fixture"

export default defineCli({ args: ["run", " \uFEFF\u3000 "], server: server() })
