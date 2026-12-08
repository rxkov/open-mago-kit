/**
 * @file packages/process-daemon/npm/index.js
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { createRequire } from "node:module"
import path from "node:path"

const require = createRequire(import.meta.url)
const supported = process.platform === "darwin" || process.platform === "linux" || process.platform === "win32"
const arch = process.arch === "arm64" || process.arch === "x64" ? process.arch : undefined
const libc = process.platform === "linux" ? (process.report.getReport().header.glibcVersionRuntime ? "gnu" : "musl") : ""
const suffix = [process.platform, arch, libc].filter(Boolean).join("-")

/** binaryPath — documented for Open MAGO Kit API/type reference. */
export const binaryPath =
  supported && arch
    ? path.join(
        path.dirname(require.resolve(`@opencode/pty-${suffix}/package.json`)),
        "bin",
        process.platform === "win32" ? "opencode-pty.exe" : "opencode-pty",
      )
    : undefined
