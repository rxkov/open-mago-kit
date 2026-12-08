/**
 * @file packages/desktop/src/main/native/smooth-scrolling.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { app } from "electron"
import { SMOOTH_SCROLLING_ENABLED_KEY } from "../storage/keys"
import { getStore } from "../storage/store"

// Chromium animates each mouse-wheel notch on Linux; native Linux apps scroll by the full delta immediately,
// so animated scrolling is opt-in there. Chromium reads the switch at launch, so a change applies after a relaunch.
/** applySmoothScrolling — documented for Open MAGO Kit API/type reference. */
export function applySmoothScrolling() {
  if (process.platform === "linux" && !getSmoothScrollingEnabled())
    app.commandLine.appendSwitch("disable-smooth-scrolling")
}

/** getSmoothScrollingEnabled — documented for Open MAGO Kit API/type reference. */
export function getSmoothScrollingEnabled() {
  return getStore().get(SMOOTH_SCROLLING_ENABLED_KEY) === true
}

/** setSmoothScrollingEnabled — documented for Open MAGO Kit API/type reference. */
export function setSmoothScrollingEnabled(enabled: boolean) {
  getStore().set(SMOOTH_SCROLLING_ENABLED_KEY, enabled)
}
