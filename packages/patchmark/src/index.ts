/**
 * @file packages/patchmark/src/index.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

export { renderBlockKindToHtml, renderBlocksToHtml, renderInlinesToHtml, escapeHtml } from "./html"
/** TailHeal — documented for Open MAGO Kit API/type reference. */
export { healStreamingInline, computeTailHeal, applyTailHeal, type TailHeal } from "./heal"
/** InlineParseOptions — documented for Open MAGO Kit API/type reference. */
export { parseInlines, type InlineParseOptions, type ReferenceDef } from "./inline"
/** export — documented for Open MAGO Kit API/type reference. */
export { createMarkdownStream, PatchmarkStream, splitPendingMarker } from "./stream"
/** export — documented for Open MAGO Kit API/type reference. */
export type {
  BlockKind,
  BlockPatch,
  HeadingLevel,
  InlineNode,
  ListItemNode,
  MarkdownBlock,
  MathDelimiter,
  StreamFrame,
  StreamOptions,
  TableAlign,
} from "./types"
