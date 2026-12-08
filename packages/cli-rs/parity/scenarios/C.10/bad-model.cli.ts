/**
 * @file packages/cli-rs/parity/scenarios/C.10/bad-model.cli.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

// An invalid `-m` fails before anything is created.
import { defineCli } from "../../cli/run"
import { server } from "./fixture"

export default defineCli({ args: ["run", "-m", "nomodel", "hi"], server: server() })
