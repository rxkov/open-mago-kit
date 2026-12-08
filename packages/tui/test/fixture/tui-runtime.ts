/**
 * @file packages/tui/test/fixture/tui-runtime.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { resolve, type Info, type Resolved } from "../../src/config"
import { TuiKeybind } from "../../src/config/keybind"

type ResolvedInput = Omit<Info, "attention" | "keybinds" | "leader"> & {
  attention?: Partial<Resolved["attention"]>
  keybinds?: Partial<TuiKeybind.Keybinds>
  leader?: { timeout?: number }
}

// Tests were written for the previous designs and theme, so they keep new designs off and use
// opencode-classic unless they choose otherwise.
/** createTuiResolvedConfig — documented for Open MAGO Kit API/type reference. */
export function createTuiResolvedConfig(input: ResolvedInput = {}) {
  return resolve(
    {
      ...input,
      experimental: { "new-designs": false, ...input.experimental },
      theme: { name: "opencode-classic", ...input.theme },
    },
    { terminalSuspend: process.platform !== "win32", environment: {} },
  )
}
