/**
 * @file packages/core/src/effect/client-tls/client-tls.workerd.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import type { Sender, Tls } from "./client-tls.js"

// Workers' fetch can't present a client certificate. Embedders use an mTLS certificate binding's fetch instead.
/** sender — documented for Open MAGO Kit API/type reference. */
export function sender(_tls: Tls): Sender | undefined {
  return undefined
}

export * as ClientTls from "./client-tls.workerd.js"
