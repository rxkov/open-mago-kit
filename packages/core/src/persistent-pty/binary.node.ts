/**
 * @file packages/core/src/persistent-pty/binary.node.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

export const available = true

/** resolveBinary — documented for Open MAGO Kit API/type reference. */
export async function resolveBinary() {
  return process.env.OPENCODE_PTY_BIN || "opencode-pty"
}
