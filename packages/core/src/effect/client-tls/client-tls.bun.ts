/**
 * @file packages/core/src/effect/client-tls/client-tls.bun.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import type { Sender, Tls } from "./client-tls.js"

// Bun's fetch takes the client certificate per request.
/** sender — documented for Open MAGO Kit API/type reference. */
export function sender(tls: Tls): Sender | undefined {
  return { fetch: globalThis.fetch, init: { tls } }
}

export * as ClientTls from "./client-tls.bun.js"
