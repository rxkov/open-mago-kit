/**
 * @file packages/desktop/src/main/windows/focus.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import type { App, BrowserWindow } from "electron"

/** FocusableWindow — documented for Open MAGO Kit API/type reference. */
export type FocusableWindow = Pick<BrowserWindow, "isMinimized" | "restore" | "show" | "focus">

/** showWindow — documented for Open MAGO Kit API/type reference. */
export function showWindow(win: Pick<FocusableWindow, "isMinimized" | "restore" | "show"> | null | undefined) {
  if (!win) return

  if (win.isMinimized()) win.restore()
  win.show()
}

/** focusWindow — documented for Open MAGO Kit API/type reference. */
export function focusWindow(
  win: Pick<FocusableWindow, "isMinimized" | "restore" | "focus"> | null | undefined,
  app: Pick<App, "focus">,
) {
  if (!win) return

  if (win.isMinimized()) win.restore()

  if (process.platform === "darwin") app.focus({ steal: true })
  win.focus()
}
