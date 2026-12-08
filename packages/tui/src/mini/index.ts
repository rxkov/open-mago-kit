/**
 * @file packages/tui/src/mini/index.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { runInteractiveDeferredMode, type RunDeferredInput } from "./runtime"

/** MiniFrontendInput — documented for Open MAGO Kit API/type reference. */
export type MiniFrontendInput = RunDeferredInput

/** runMiniFrontend — documented for Open MAGO Kit API/type reference. */
export async function runMiniFrontend(input: MiniFrontendInput): Promise<void> {
  await runInteractiveDeferredMode(input)
}
