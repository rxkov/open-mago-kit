/**
 * @file packages/merman/src/gitgraph/types.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

export type GitGraphDirection = "LR" | "TB" | "BT"
/** GitGraphCommitType — documented for Open MAGO Kit API/type reference. */
export type GitGraphCommitType = "NORMAL" | "REVERSE" | "HIGHLIGHT"

/** GitGraphBranch — documented for Open MAGO Kit API/type reference. */
export interface GitGraphBranch {
  name: string
  order?: number
  head?: string
}

/** GitGraphCommit — documented for Open MAGO Kit API/type reference. */
export interface GitGraphCommit {
  id: string
  message?: string
  tags: string[]
  type: GitGraphCommitType
  branch: string
  parents: string[]
}

/** GitGraphDiagram — documented for Open MAGO Kit API/type reference. */
export interface GitGraphDiagram {
  direction: GitGraphDirection
  branches: GitGraphBranch[]
  commits: GitGraphCommit[]
}

/** GitGraphDiagramRenderOptions — documented for Open MAGO Kit API/type reference. */
export interface GitGraphDiagramRenderOptions {
  /** Parsed for Mermaid compatibility. Git graphs always use a vertical terminal layout. */
  direction?: GitGraphDirection
}

/** GitGraphCellStyle — documented for Open MAGO Kit API/type reference. */
export type GitGraphCellStyle =
  | `branch${0 | 1 | 2 | 3 | 4 | 5 | 6 | 7}`
  | "commit"
  | "merge"
  | "highlight"
  | "reverse"
  | "label"
