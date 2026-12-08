/**
 * @file packages/tui/src/mini/session-data.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import type { FooterView, MiniFormRequest, MiniPermissionRequest } from "./types"

/** pickBlockerView — documented for Open MAGO Kit API/type reference. */
export function pickBlockerView(input: { permission?: MiniPermissionRequest; form?: MiniFormRequest }): FooterView {
  if (input.permission) return { type: "permission", request: input.permission }
  if (input.form) return { type: "form", request: input.form }
  return { type: "prompt" }
}

/** blockerStatus — documented for Open MAGO Kit API/type reference. */
export function blockerStatus(view: FooterView) {
  if (view.type === "permission") return "awaiting permission"
  if (view.type === "form") return "awaiting form"
  return ""
}
