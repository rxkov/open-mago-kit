/**
 * @file packages/data/app/src/wawoff2.d.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

declare module "wawoff2" {
  /** decompress — documented for Open MAGO Kit API/type reference. */
  export function decompress(input: Uint8Array): Promise<Uint8Array>
  /** compress — documented for Open MAGO Kit API/type reference. */
  export function compress(input: Uint8Array): Promise<Uint8Array>
}
