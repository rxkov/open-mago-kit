/**
 * @file packages/cli-rs/parity/scenarios/C.5/login-shortcut-help.cli.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { defineCli } from "../../cli/run"

// The hidden `login` shortcut has its own help, with `auth login`'s arguments and flags.
export default defineCli({ args: ["login", "--help"] })
