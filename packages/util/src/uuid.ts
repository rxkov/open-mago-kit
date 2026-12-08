/**
 * @file packages/util/src/uuid.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

const fallback = () => Math.random().toString(16).slice(2)

/** uuid — documented for Open MAGO Kit API/type reference. */
export function uuid() {
  const c = globalThis.crypto

  if (!c || typeof c.randomUUID !== "function") return fallback()

  if (typeof globalThis.isSecureContext === "boolean" && !globalThis.isSecureContext) return fallback()

  try {
    return c.randomUUID()
  } catch {
    return fallback()
  }
}
