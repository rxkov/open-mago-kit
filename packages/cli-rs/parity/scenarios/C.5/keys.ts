/**
 * @file packages/cli-rs/parity/scenarios/C.5/keys.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

// Keys and a step helper for the C.5 and C.6 P-PTY scenarios.
import type { PtyStep } from "../../pty/run"

/** down — documented for Open MAGO Kit API/type reference. */
export const down = "\x1b[B"
/** right — documented for Open MAGO Kit API/type reference. */
export const right = "\x1b[C"
/** enter — documented for Open MAGO Kit API/type reference. */
export const enter = "\r"
/** escape — documented for Open MAGO Kit API/type reference. */
export const escape = "\x1b"
/** space — documented for Open MAGO Kit API/type reference. */
export const space = " "

// Keys, then a checkpoint once the screen shows `until` (when given) and has settled.
/** press — documented for Open MAGO Kit API/type reference. */
export function press(keys: string, checkpoint: string, until?: string): PtyStep {
  return { keys, until: until === undefined ? undefined : { screen: until }, settle: 300, checkpoint }
}

// The first frame: the command starts, connects, and draws its first prompt.
/** first — documented for Open MAGO Kit API/type reference. */
export function first(until: string, checkpoint: string): PtyStep {
  return { until: { screen: until }, settle: 300, checkpoint, timeout: 30_000 }
}
