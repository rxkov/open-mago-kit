/**
 * @file packages/plugin/src/tui/plugin.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import type { Context } from "./context.js"

/** export — documented for Open MAGO Kit API/type reference. */
export type { Context }

/** Cleanup — documented for Open MAGO Kit API/type reference. */
export type Cleanup = () => Promise<void> | void

/** Definition — documented for Open MAGO Kit API/type reference. */
export interface Definition {
  readonly id: string
  readonly setup: (context: Context) => Promise<Cleanup | void> | Cleanup | void
}

/** define — documented for Open MAGO Kit API/type reference. */
export function define(plugin: Definition) {
  return plugin
}
