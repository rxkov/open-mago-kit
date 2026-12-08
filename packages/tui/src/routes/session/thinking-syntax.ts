/**
 * @file packages/tui/src/routes/session/thinking-syntax.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { SyntaxStyle, type NativeResourceOwner, type RGBA } from "@opentui/core"

/** generateThinkingSyntax — documented for Open MAGO Kit API/type reference. */
export function generateThinkingSyntax(syntax: SyntaxStyle, foreground: RGBA, owner: NativeResourceOwner) {
  return SyntaxStyle.fromStyles(
    Object.fromEntries(syntax.getRegisteredNames().map((name) => [name, { ...syntax.getStyle(name), fg: foreground }])),
    owner,
  )
}
