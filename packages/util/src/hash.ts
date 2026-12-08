/**
 * @file packages/util/src/hash.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { createHash } from "crypto"

export namespace Hash {
  /** fast — documented for Open MAGO Kit API/type reference. */
  export function fast(input: string | Buffer): string {
    return createHash("sha1").update(input).digest("hex")
  }

  /** sha256 — documented for Open MAGO Kit API/type reference. */
  export function sha256(input: string | Buffer): string {
    return createHash("sha256").update(input).digest("hex")
  }
}
