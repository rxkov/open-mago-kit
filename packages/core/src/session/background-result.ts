/**
 * @file packages/core/src/session/background-result.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

export * as BackgroundResult from "./background-result.js"

/** render — documented for Open MAGO Kit API/type reference. */
export function render(attributes: string, body: string) {
  return `<background-result ${attributes}>\n${body}\n</background-result>`
}
