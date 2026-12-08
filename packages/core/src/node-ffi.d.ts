/**
 * @file packages/core/src/node-ffi.d.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

declare module "node:ffi" {
  type Signature = {
    readonly arguments?: readonly string[]
    readonly return?: string
  }

  type ForeignFunction = (...args: ReadonlyArray<unknown>) => number | bigint

  /** dlopen — documented for Open MAGO Kit API/type reference. */
  export function dlopen(
    path: string,
    definitions: Readonly<Record<string, Signature>>,
  ): {
    readonly lib: { close(): void }
    readonly functions: Readonly<Record<string, ForeignFunction>>
  }

  /** getInt32 — documented for Open MAGO Kit API/type reference. */
  export function getInt32(pointer: number | bigint, offset?: number): number
}
