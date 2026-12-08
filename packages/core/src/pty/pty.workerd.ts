/**
 * @file packages/core/src/pty/pty.workerd.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import type { Proc } from "./pty.js"

/** export — documented for Open MAGO Kit API/type reference. */
export type { Disp, Exit, Opts, Proc } from "./pty.js"

// workerd cannot spawn processes; the Pty service surfaces this as a defect if
// a terminal is ever requested on this runtime.
/** spawn — documented for Open MAGO Kit API/type reference. */
export function spawn(): Proc {
  throw new Error("Pseudo-terminals are unavailable on the workerd runtime")
}
