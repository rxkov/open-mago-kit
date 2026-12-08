/**
 * @file packages/plugin/src/promise/shell.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import type { Hooks } from "./registration.js"

/** ShellCreateBefore — documented for Open MAGO Kit API/type reference. */
export interface ShellCreateBefore {
  command: string
  cwd: string
  timeout: number
  shell: string
  env: Record<string, string | undefined>
}

/** ShellHooks — documented for Open MAGO Kit API/type reference. */
export interface ShellHooks {
  readonly "create.before": ShellCreateBefore
}

/** ShellDomain — documented for Open MAGO Kit API/type reference. */
export interface ShellDomain {
  readonly hook: Hooks<ShellHooks>
}
