/**
 * @file packages/app/src/runtime/persistence/base64.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { base64Decode } from "@opencode/util/encode"

/** decode64 — documented for Open MAGO Kit API/type reference. */
export function decode64(value: string | undefined) {
  if (value === undefined) return

  try {
    return base64Decode(value)
  } catch {
    return
  }
}
