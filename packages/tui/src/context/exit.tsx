/**
 * @file packages/tui/src/context/exit.tsx
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { createSimpleContext } from "./helper"

/** Exit — documented for Open MAGO Kit API/type reference. */
export type Exit = (reason?: unknown) => void

/** export — documented for Open MAGO Kit API/type reference. */
export const { use: useExit, provider: ExitProvider } = createSimpleContext({
  name: "Exit",
  init: (input: { exit: Exit }) => input.exit,
})
