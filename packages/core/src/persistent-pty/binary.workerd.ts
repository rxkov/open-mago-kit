/**
 * @file packages/core/src/persistent-pty/binary.workerd.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

export const available = false

/** resolveBinary — documented for Open MAGO Kit API/type reference. */
export async function resolveBinary(): Promise<string> {
  throw new Error("Persistent PTYs are unavailable in this runtime")
}
