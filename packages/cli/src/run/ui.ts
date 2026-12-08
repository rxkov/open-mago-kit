/**
 * @file packages/cli/src/run/ui.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { EOL } from "node:os"

/** Style — documented for Open MAGO Kit API/type reference. */
export const Style = {
  TEXT_DIM: "\x1b[90m",
  TEXT_NORMAL: "\x1b[0m",
  TEXT_WARNING_BOLD: "\x1b[93m\x1b[1m",
  TEXT_DANGER_BOLD: "\x1b[91m\x1b[1m",
}

/** println — documented for Open MAGO Kit API/type reference. */
export function println(...message: string[]) {
  process.stderr.write(message.join(" ") + EOL)
}

let blank = false

/** empty — documented for Open MAGO Kit API/type reference. */
export function empty() {
  if (blank) return
  println(Style.TEXT_NORMAL)
  blank = true
}

/** error — documented for Open MAGO Kit API/type reference. */
export function error(message: string) {
  if (message.startsWith("Error: ")) message = message.slice("Error: ".length)
  println(Style.TEXT_DANGER_BOLD + "Error: " + Style.TEXT_NORMAL + message)
}

export * as UI from "./ui"
