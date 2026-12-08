/**
 * @file packages/core/src/persistent-pty/pty-binding.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { binaryPath } from "@opencode/pty"

const binding: string | { readonly path: string; readonly version: string; readonly sha256: string } | undefined =
  binaryPath

export default binding
