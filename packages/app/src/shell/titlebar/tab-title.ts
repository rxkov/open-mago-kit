/**
 * @file packages/app/src/shell/titlebar/tab-title.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { isFallbackTitle } from "@opencode/util/session-title-fallback"

// Draft, preparing, and untitled session tabs share one localized label.
/** sessionTabTitle — documented for Open MAGO Kit API/type reference. */
export function sessionTabTitle(title: string | undefined, fallback: string) {
  return !title || isFallbackTitle(title) ? fallback : title
}
