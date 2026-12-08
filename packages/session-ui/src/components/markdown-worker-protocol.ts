/**
 * @file packages/session-ui/src/components/markdown-worker-protocol.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import type { Block } from "./markdown-stream"

/** MarkdownToken — documented for Open MAGO Kit API/type reference. */
export type MarkdownToken = [content: string, style: string]

/** Only the worker can supply fragments. The prose never authorizes styles on a subtree. */
export type MarkdownHTML = string | { html: string; fragments: Map<string, string> }

/** Projections and highlight streams keep separate per-key caches, so a disposal names the one it clears. */
export type MarkdownWorkerLaneTarget = "project" | "highlight"

/** MarkdownWorkerRequest — documented for Open MAGO Kit API/type reference. */
export type MarkdownWorkerRequest =
  | { type: "parse"; id: number; text: string }
  | { type: "project"; id: number; key: string; text: string; live: boolean }
  | { type: "highlight"; id: number; key: string; text: string; language: string; complete?: boolean }
  | { type: "dispose"; target: MarkdownWorkerLaneTarget; key: string }

/** MarkdownWorkerResponse — documented for Open MAGO Kit API/type reference. */
export type MarkdownWorkerResponse =
  | { type: "parse"; id: number; html: MarkdownHTML }
  | { type: "project"; id: number; key: string; from: number; blocks: Block[] }
  | {
      type: "highlight"
      id: number
      key: string
      language: string
      reset: boolean
      stable: MarkdownToken[]
      unstable: MarkdownToken[]
    }
  | { type: "error"; id: number; key?: string; message: string }

/** MarkdownWorkerState — documented for Open MAGO Kit API/type reference. */
export type MarkdownWorkerState = {
  id: number
  generation: number
  language: string
  stable: MarkdownToken[]
  unstable: MarkdownToken[]
}

/** shouldReleaseMarkdownWorkerState — documented for Open MAGO Kit API/type reference. */
export function shouldReleaseMarkdownWorkerState(complete: boolean, latestID: number | undefined, responseID: number) {
  return complete && latestID === responseID
}

// A streamed answer keeps its settled blocks, so each projection response carries only the blocks from the first one
// that changed since the previous response for its key. Resending them all copied the whole answer on every delta.
/** diffProjectionBlocks — documented for Open MAGO Kit API/type reference. */
export function diffProjectionBlocks(previous: Block[] | undefined, next: Block[]) {
  const same = previous ? next.findIndex((block, index) => block !== previous[index]) : 0
  const from = same === -1 ? next.length : same

  return { from, blocks: next.slice(from) }
}

/** applyProjectionBlocks — documented for Open MAGO Kit API/type reference. */
export function applyProjectionBlocks(previous: Block[] | undefined, from: number, blocks: Block[]) {
  return [...(previous ?? []).slice(0, from), ...blocks]
}

/** markdownBlockKey — documented for Open MAGO Kit API/type reference. */
export function markdownBlockKey(owner: string, cacheKey: string | undefined, index: number, mode: string) {
  return `${owner}:${cacheKey ? `${cacheKey}:${index}:${mode}` : `block:${index}`}`
}

/** applyMarkdownWorkerResponse — documented for Open MAGO Kit API/type reference. */
export function applyMarkdownWorkerResponse(
  state: MarkdownWorkerState | undefined,
  response: Extract<MarkdownWorkerResponse, { type: "highlight" }>,
) {
  if (state && response.id <= state.id) return state

  return {
    id: response.id,
    generation: (state?.generation ?? 0) + (response.reset ? 1 : 0),
    language: response.language,
    stable: response.reset ? response.stable : [...(state?.stable ?? []), ...response.stable],
    unstable: response.unstable,
  }
}
