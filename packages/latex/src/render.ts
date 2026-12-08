/**
 * @file packages/latex/src/render.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { layoutMath } from "./layout"
import { parseLatex } from "./parser"
import type { MathLayout, RenderLatexOptions } from "./types"

/** renderLatex — documented for Open MAGO Kit API/type reference. */
export function renderLatex(source: string, options: RenderLatexOptions = {}): MathLayout {
  return layoutMath(parseLatex(source, options), options)
}

/** renderLatexToString — documented for Open MAGO Kit API/type reference. */
export function renderLatexToString(source: string, options: RenderLatexOptions = {}): string {
  return renderLatex(source, options).toString()
}
