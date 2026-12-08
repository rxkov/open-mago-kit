/**
 * @file packages/data/app/src/cloudflare-workers.d.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

// The part of the Workers runtime module the site uses (lib/resource.cloudflare.ts). The full
// @cloudflare/workers-types would replace the DOM types the pages are written against.
declare module "cloudflare:workers" {
  /** env — documented for Open MAGO Kit API/type reference. */
  export const env: Record<string, unknown>
  /** waitUntil — documented for Open MAGO Kit API/type reference. */
  export function waitUntil(promise: Promise<unknown>): void
}
