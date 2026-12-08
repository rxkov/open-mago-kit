/**
 * @file packages/util/src/runtime/import.workerd.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

const unavailable = () => new Error("Dynamic module loading is unavailable on workerd")

/** importModule — documented for Open MAGO Kit API/type reference. */
export function importModule(_specifier: string): Promise<unknown> {
  return Promise.reject(unavailable())
}

/** resolveModule — documented for Open MAGO Kit API/type reference. */
export function resolveModule(_specifier: string, _directory: string): string {
  throw unavailable()
}
