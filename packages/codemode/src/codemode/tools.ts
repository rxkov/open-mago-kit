/**
 * @file packages/codemode/src/codemode/tools.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import type { Namespace } from "./namespace.js"
import type { Tool } from "./tool.js"

/** Tools — documented for Open MAGO Kit API/type reference. */
export type Tools<R = never> = {
  readonly [name: string]: Tool<R> | Namespace<R> | Tools<R>
}
