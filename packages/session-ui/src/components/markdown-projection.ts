/**
 * @file packages/session-ui/src/components/markdown-projection.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import type { Block, Projection } from "./markdown-stream"

/** completedProjection — documented for Open MAGO Kit API/type reference. */
export function completedProjection(text: string): Projection {
  return { text, blocks: [{ raw: text, src: text, mode: "full" }] }
}

/** canReusePendingBlock — documented for Open MAGO Kit API/type reference. */
export function canReusePendingBlock(current: Pick<Block, "mode" | "raw"> | undefined, next: Block) {
  if (!current || current.mode !== next.mode) return false

  if (next.mode === "code" || next.mode === "live") return next.raw.startsWith(current.raw)

  return current.raw === next.raw
}
