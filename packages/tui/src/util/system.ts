/**
 * @file packages/tui/src/util/system.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { release } from "node:os"

/** describeOS — documented for Open MAGO Kit API/type reference. */
export function describeOS() {
  const name =
    process.platform === "darwin"
      ? "macOS"
      : process.platform === "win32"
        ? "Windows"
        : process.platform === "linux"
          ? "Linux"
          : process.platform
  // Under emulation on Windows ARM64, process.arch reads x64 but PROCESSOR_IDENTIFIER still names the ARM host.
  const emulated =
    process.platform === "win32" && process.arch === "x64" && process.env.PROCESSOR_IDENTIFIER?.startsWith("ARM")
  return `${name} ${release()} (${process.arch}${emulated ? ", emulated on ARM64" : ""})`
}

/** describeTerminal — documented for Open MAGO Kit API/type reference. */
export function describeTerminal() {
  const program = process.env.TERM_PROGRAM || process.env.TERM || "unknown"
  const version = process.env.TERM_PROGRAM_VERSION ? ` ${process.env.TERM_PROGRAM_VERSION}` : ""
  const multiplexer = process.env.TMUX ? " in tmux" : process.env.STY ? " in screen" : ""
  return `${program}${version}${multiplexer}`
}
