/**
 * @file packages/plugin/src/worktree.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

export interface WorktreeCreateInput {
  readonly sourceDirectory: string
  /** Suggested destination after naming and collision handling. Strategies may return a different directory. */
  readonly directory: string
  /** Starting ref, not the name of a new branch. Reject unsupported refs rather than ignoring them. */
  readonly branch?: string
}

/** WorktreeRemoveInput — documented for Open MAGO Kit API/type reference. */
export interface WorktreeRemoveInput {
  readonly directory: string
  readonly force: boolean
}

/** WorktreeResult — documented for Open MAGO Kit API/type reference. */
export interface WorktreeResult {
  /** Actual directory created by the strategy, used for inventory and startup commands. */
  readonly directory: string
}

/** WorktreeEntry — documented for Open MAGO Kit API/type reference. */
export interface WorktreeEntry extends WorktreeResult {
  readonly type: "root" | "worktree"
}
