/**
 * @file packages/plugin/src/promise/worktree.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import type { WorktreeApi } from "@opencode/client/promise/api"
import type { WorktreeCreateInput, WorktreeEntry, WorktreeRemoveInput, WorktreeResult } from "../worktree.js"
import type { Transform } from "./registration.js"

/** WorktreeDefinition — documented for Open MAGO Kit API/type reference. */
export interface WorktreeDefinition {
  readonly id: string
  readonly create: (input: WorktreeCreateInput, context: { readonly signal: AbortSignal }) => Promise<WorktreeResult>
  readonly remove: (input: WorktreeRemoveInput, context: { readonly signal: AbortSignal }) => Promise<void>
  readonly list: (
    sourceDirectory: string,
    context: { readonly signal: AbortSignal },
  ) => Promise<readonly WorktreeEntry[]>
}

/** WorktreeEditor — documented for Open MAGO Kit API/type reference. */
export interface WorktreeEditor {
  /** Registers an implementation and selects it as the default. Later active registrations win. */
  add(definition: WorktreeDefinition): void
}

/** WorktreeDomain — documented for Open MAGO Kit API/type reference. */
export interface WorktreeDomain extends WorktreeApi {
  readonly transform: Transform<WorktreeEditor>
  readonly reload: () => Promise<void>
}
