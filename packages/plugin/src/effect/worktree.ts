/**
 * @file packages/plugin/src/effect/worktree.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import type { WorktreeApi } from "@opencode/client/effect/api"
import type { Effect } from "effect"
import type { WorktreeCreateInput, WorktreeEntry, WorktreeRemoveInput, WorktreeResult } from "../worktree.js"
import type { Transform } from "./registration.js"

/** WorktreeDefinition — documented for Open MAGO Kit API/type reference. */
export interface WorktreeDefinition {
  readonly id: string
  readonly create: (input: WorktreeCreateInput) => Effect.Effect<WorktreeResult, unknown>
  readonly remove: (input: WorktreeRemoveInput) => Effect.Effect<void, unknown>
  readonly list: (sourceDirectory: string) => Effect.Effect<readonly WorktreeEntry[], unknown>
}

/** WorktreeEditor — documented for Open MAGO Kit API/type reference. */
export interface WorktreeEditor {
  /** Registers an implementation and selects it as the default. Later active registrations win. */
  add(definition: WorktreeDefinition): void
}

/** WorktreeDomain — documented for Open MAGO Kit API/type reference. */
export interface WorktreeDomain extends WorktreeApi<unknown> {
  readonly transform: Transform<WorktreeEditor>
  readonly reload: () => Effect.Effect<void>
}
