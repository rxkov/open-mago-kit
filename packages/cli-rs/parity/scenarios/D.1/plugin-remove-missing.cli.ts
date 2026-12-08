/**
 * @file packages/cli-rs/parity/scenarios/D.1/plugin-remove-missing.cli.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

// `plugin remove` of a package that no config lists: nothing is written.
import { defineCli } from "../../cli/run"
import { env } from "./ts"

export default defineCli({ args: ["plugin", "remove", "not-configured"], env })
